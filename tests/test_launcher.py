import os
import signal
from unittest.mock import MagicMock

import pytest

from scripts import run


@pytest.fixture
def launcher_root(monkeypatch, tmp_path):
    monkeypatch.setattr(run, 'PROJECT_ROOT', tmp_path)
    (tmp_path / 'frontend/node_modules/vite').mkdir(parents=True)
    monkeypatch.setattr(run.shutil, 'which', lambda name: '/test/bin/npm')
    return tmp_path


@pytest.mark.parametrize('mode,expected_count', [('sandbox', 3), ('real', 2), (None, 3)])
def test_launcher_email_modes(monkeypatch, launcher_root, capsys, caplog, mode, expected_count):
    for key in ('EMAIL_MODE', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_PASSWORD'):
        monkeypatch.delenv(key, raising=False)
    lines = ['SMTP_HOST=smtp.gmail.com', 'SMTP_PORT=587', 'SMTP_PASSWORD=synthetic-test-password']
    if mode is not None:
        lines.insert(0, 'EMAIL_MODE=' + mode)
    (launcher_root / '.env').write_text('\n'.join(lines), encoding='utf-8')
    launches = []

    def start(command, **kwargs):
        launches.append((command, kwargs, os.environ['SMTP_HOST'], os.environ['SMTP_PORT']))
        process = MagicMock()
        process.poll.return_value = 0
        return process

    monkeypatch.setattr(run.subprocess, 'Popen', start)
    run.main()

    commands = [item[0] for item in launches]
    assert len(commands) == expected_count
    assert sum('sandbox.mail_server' in c for c in commands) == (0 if mode == 'real' else 1)
    assert any('uvicorn' in c for c in commands)
    ui = next(item for item in launches if '/test/bin/npm' in item[0])
    assert ui[1]['cwd'] == launcher_root / 'frontend'
    assert ui[0][-3:] == ['--port', '5173', '--strictPort']
    assert not any('streamlit' in c for c in commands)
    expected = ('smtp.gmail.com', '587') if mode == 'real' else ('127.0.0.1', '1025')
    assert all((host, port) == expected for _, _, host, port in launches)
    assert (os.environ['SMTP_HOST'], os.environ['SMTP_PORT']) == expected
    output = capsys.readouterr()
    assert 'synthetic-test-password' not in output.out + output.err + caplog.text
    assert all('synthetic-test-password' not in ' '.join(c) for c in commands)


def test_launcher_rejects_missing_npm_before_starting_services(monkeypatch, launcher_root):
    monkeypatch.setattr(run.shutil, 'which', lambda name: None)
    start = MagicMock()
    monkeypatch.setattr(run.subprocess, 'Popen', start)
    with pytest.raises(SystemExit, match='Node.js/npm is missing'):
        run.main()
    start.assert_not_called()


def test_launcher_rejects_missing_frontend_install(monkeypatch, launcher_root):
    (launcher_root / 'frontend/node_modules/vite').rmdir()
    with pytest.raises(SystemExit, match='npm --prefix frontend ci'):
        run.main()


@pytest.mark.skipif(os.name == 'nt', reason='POSIX process-group cleanup')
def test_interrupt_stops_backend_and_frontend_process_groups(monkeypatch, launcher_root):
    monkeypatch.setenv('EMAIL_MODE', 'sandbox')
    processes = []

    def start(command, **kwargs):
        process = MagicMock(pid=10000 + len(processes))
        process.poll.return_value = None
        processes.append(process)
        assert kwargs['start_new_session']
        return process

    def interrupt(_):
        raise KeyboardInterrupt

    stopped = []
    monkeypatch.setattr(run.subprocess, 'Popen', start)
    monkeypatch.setattr(run.time, 'sleep', interrupt)
    monkeypatch.setattr(run.os, 'killpg', lambda pid, sig: stopped.append((pid, sig)))
    run.main()
    assert stopped == [(p.pid, signal.SIGTERM) for p in processes]
    assert len(stopped) == 3
    assert all(p.wait.called for p in processes)
