"""Start TechStock AI with the React interface.

Runs the local sandbox mail capture (when enabled), FastAPI and the Vite dev server.
Stop everything with Ctrl+C.
"""
import os
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path

from dotenv import load_dotenv


def stop(processes):
    for process in processes:
        if process.poll() is not None:
            continue
        if os.name == 'nt':
            subprocess.run(['taskkill', '/PID', str(process.pid), '/T', '/F'], capture_output=True)
        else:
            try:
                os.killpg(os.getpgid(process.pid), signal.SIGTERM)
            except ProcessLookupError:
                pass


def main():
    root = Path(__file__).resolve().parents[1]
    os.chdir(root)
    load_dotenv(dotenv_path=Path('.env'))

    sandbox_email = os.getenv('EMAIL_MODE', 'sandbox') == 'sandbox'
    api_port = int(os.getenv('API_PORT', '8000'))
    frontend = root / 'frontend'
    if not (frontend / 'node_modules').exists():
        print('Frontend dependencies are missing. Run: cd frontend && npm install')
        return 1
    npm = shutil.which('npm')
    if not npm:
        print('npm was not found. Install Node.js 20+ and run: cd frontend && npm install')
        return 1

    if sandbox_email:
        os.environ['SMTP_HOST'] = '127.0.0.1'
        os.environ['SMTP_PORT'] = '1025'

    child_env = os.environ.copy()
    child_env['VITE_API_TARGET'] = f'http://127.0.0.1:{api_port}'
    new_session = {'start_new_session': True} if os.name != 'nt' else {}

    processes = []
    try:
        if sandbox_email:
            processes.append(subprocess.Popen([sys.executable, '-m', 'sandbox.mail_server'], **new_session))
        processes.append(subprocess.Popen([
            sys.executable, '-m', 'uvicorn', 'backend.main:app',
            '--host', '127.0.0.1', '--port', str(api_port),
        ], **new_session))
        processes.append(subprocess.Popen([
            npm, 'run', 'dev', '--', '--host', '127.0.0.1',
        ], cwd=frontend, env=child_env, **new_session))

        print(f'React interface: http://127.0.0.1:5173')
        print(f'API documentation: http://127.0.0.1:{api_port}/docs')
        print(f'API health: http://127.0.0.1:{api_port}/health')
        if sandbox_email:
            print('Sandbox email: 127.0.0.1:1025 (messages saved in data/mail)')
        print('Press Ctrl+C to stop.')

        while all(process.poll() is None for process in processes):
            time.sleep(1)
    finally:
        stop(processes)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
