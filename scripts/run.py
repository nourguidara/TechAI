"""Start the React/Vite UI, FastAPI backend and optional local SMTP capture."""
import os
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[1]


def frontend_command():
    npm = shutil.which('npm')
    if npm is None:
        raise SystemExit('Node.js/npm is missing. Install Node.js 22.12+ (or a newer supported LTS).')
    if not (PROJECT_ROOT / 'frontend/node_modules/vite').is_dir():
        raise SystemExit('Frontend dependencies are missing. Run: npm --prefix frontend ci')
    command = [npm, 'run', 'dev', '--', '--port', '5173', '--strictPort']
    return ['cmd', '/c', *command] if os.name == 'nt' else command


def main():
    load_dotenv(dotenv_path=PROJECT_ROOT / '.env')
    ui_command = frontend_command()
    sandbox_email = os.getenv('EMAIL_MODE', 'sandbox') == 'sandbox'
    if sandbox_email:
        os.environ['SMTP_HOST'] = '127.0.0.1'
        os.environ['SMTP_PORT'] = '1025'

    processes = []

    def start(command, cwd=PROJECT_ROOT):
        processes.append(subprocess.Popen(command, cwd=cwd, start_new_session=os.name != 'nt'))

    try:
        if sandbox_email:
            start([sys.executable, '-m', 'sandbox.mail_server'])
        start([sys.executable, '-m', 'uvicorn', 'backend.main:app',
               '--host', '127.0.0.1', '--port', '8000'])
        start(ui_command, cwd=PROJECT_ROOT / 'frontend')
        print('React: http://127.0.0.1:5173 | API: http://127.0.0.1:8000/docs', flush=True)
        while all(p.poll() is None for p in processes):
            time.sleep(1)
        failed = next((p.returncode for p in processes if p.poll() not in (None, 0)), None)
        if failed:
            raise SystemExit(failed)
    except KeyboardInterrupt:
        pass
    finally:
        for process in processes:
            if process.poll() is None:
                if os.name == 'nt':
                    subprocess.run(['taskkill', '/PID', str(process.pid), '/T', '/F'], capture_output=True)
                else:
                    os.killpg(process.pid, signal.SIGTERM)
        for process in processes:
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                if os.name == 'nt':
                    process.kill()
                else:
                    os.killpg(process.pid, signal.SIGKILL)
                process.wait()


if __name__ == '__main__':
    main()
