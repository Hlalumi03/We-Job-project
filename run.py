#!/usr/bin/env python3
"""
We-Job Project Startup Script

This script manages starting both backend and frontend servers with a single command.
Supports multiple modes: full stack, backend only, frontend only, and setup.

Usage:
    python run.py                  # Start both backend and frontend
    python run.py --backend        # Start backend only
    python run.py --frontend       # Start frontend only
    python run.py --setup          # Run setup (venv, deps, db, migrations)
    python run.py --help           # Show help message
"""

import os
import sys
import subprocess
import argparse
import platform
import time
from pathlib import Path

# Colors for terminal output
class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'
    UNDERLINE = '\033[4m'

def print_header(text):
    """Print a styled header"""
    print(f"\n{Colors.BOLD}{Colors.OKCYAN}{'='*60}")
    print(f"{text.center(60)}")
    print(f"{'='*60}{Colors.ENDC}\n")

def print_success(text):
    """Print success message"""
    print(f"{Colors.OKGREEN}✓ {text}{Colors.ENDC}")

def print_error(text):
    """Print error message"""
    print(f"{Colors.FAIL}✗ {text}{Colors.ENDC}")

def print_info(text):
    """Print info message"""
    print(f"{Colors.OKBLUE}ℹ {text}{Colors.ENDC}")

def print_warning(text):
    """Print warning message"""
    print(f"{Colors.WARNING}⚠ {text}{Colors.ENDC}")

def get_project_root():
    """Get the project root directory"""
    return Path(__file__).parent.absolute()

def get_python_executable():
    """Get the Python executable path"""
    if sys.platform == "win32":
        venv_python = get_project_root() / "backend" / "venv" / "Scripts" / "python.exe"
    else:
        venv_python = get_project_root() / "backend" / "venv" / "bin" / "python"
    
    return str(venv_python) if venv_python.exists() else sys.executable

def check_prerequisites():
    """Check if Python, Node.js, and PostgreSQL are installed"""
    print_header("Checking Prerequisites")
    
    # Check Python
    try:
        result = subprocess.run([sys.executable, "--version"], capture_output=True, text=True)
        python_version = result.stdout.strip()
        print_success(f"Python: {python_version}")
    except Exception as e:
        print_error(f"Python not found: {e}")
        return False
    
    # Check Node.js
    try:
        result = subprocess.run(["node", "--version"], capture_output=True, text=True)
        node_version = result.stdout.strip()
        print_success(f"Node.js: {node_version}")
    except Exception:
        print_warning("Node.js not found - frontend will not work")
        return False
    
    # Check PostgreSQL
    try:
        if sys.platform == "win32":
            result = subprocess.run(["psql", "--version"], capture_output=True, text=True)
        else:
            result = subprocess.run(["psql", "--version"], capture_output=True, text=True)
        pg_version = result.stdout.strip()
        print_success(f"PostgreSQL: {pg_version}")
    except Exception:
        print_warning("PostgreSQL not found - database will not work")
        print_info("Install PostgreSQL from https://www.postgresql.org/download/")
    
    return True

def setup_backend():
    """Setup backend - create venv, install deps, setup database"""
    print_header("Setting Up Backend")
    
    project_root = get_project_root()
    backend_dir = project_root / "backend"
    
    # Create virtual environment if it doesn't exist
    venv_path = backend_dir / "venv"
    if not venv_path.exists():
        print_info("Creating virtual environment...")
        try:
            subprocess.run([sys.executable, "-m", "venv", str(venv_path)], check=True)
            print_success("Virtual environment created")
        except subprocess.CalledProcessError as e:
            print_error(f"Failed to create virtual environment: {e}")
            return False
    else:
        print_info("Virtual environment already exists")
    
    # Install dependencies
    python_exe = get_python_executable()
    print_info("Installing Python dependencies...")
    try:
        subprocess.run(
            [python_exe, "-m", "pip", "install", "-r", "requirements.txt"],
            cwd=str(backend_dir),
            check=True
        )
        print_success("Dependencies installed")
    except subprocess.CalledProcessError as e:
        print_error(f"Failed to install dependencies: {e}")
        return False
    
    # Create .env if it doesn't exist
    env_path = backend_dir / ".env"
    env_example = backend_dir / ".env.example"
    if not env_path.exists():
        if env_example.exists():
            import shutil
            shutil.copy(env_example, env_path)
            print_success(".env file created from .env.example")
            print_warning("Please update .env with your database credentials")
        else:
            print_warning(".env file not found - please create it manually")
    else:
        print_info(".env file already exists")
    
    # Run migrations
    print_info("Running database migrations...")
    try:
        subprocess.run(
            [python_exe, "-m", "alembic", "upgrade", "head"],
            cwd=str(backend_dir),
            check=True
        )
        print_success("Database migrations completed")
    except subprocess.CalledProcessError as e:
        print_warning(f"Migration might have issues (this is okay if DB is not set up): {e}")
    
    return True

def setup_frontend():
    """Setup frontend - install npm dependencies"""
    print_header("Setting Up Frontend")
    
    project_root = get_project_root()
    frontend_dir = project_root / "frontend"
    
    print_info("Installing npm dependencies...")
    try:
        subprocess.run(
            ["npm", "install"],
            cwd=str(frontend_dir),
            check=True
        )
        print_success("npm dependencies installed")
    except subprocess.CalledProcessError as e:
        print_error(f"Failed to install npm dependencies: {e}")
        return False
    
    return True

def start_backend():
    """Start the backend server"""
    project_root = get_project_root()
    backend_dir = project_root / "backend"
    python_exe = get_python_executable()
    
    print_header("Starting Backend Server")
    print_info(f"Using Python: {python_exe}")
    print_info("Starting uvicorn on http://localhost:8000")
    print_info("API docs available at http://localhost:8000/docs")
    print_warning("Press Ctrl+C to stop the server\n")
    
    try:
        subprocess.run(
            [python_exe, "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
            cwd=str(backend_dir)
        )
    except KeyboardInterrupt:
        print_warning("\nBackend server stopped")
    except Exception as e:
        print_error(f"Failed to start backend: {e}")

def start_frontend():
    """Start the frontend development server"""
    project_root = get_project_root()
    frontend_dir = project_root / "frontend"
    
    print_header("Starting Frontend Server")
    print_info("Starting Vite dev server on http://localhost:3000")
    print_warning("Press Ctrl+C to stop the server\n")
    
    try:
        subprocess.run(
            ["npm", "run", "dev"],
            cwd=str(frontend_dir)
        )
    except KeyboardInterrupt:
        print_warning("\nFrontend server stopped")
    except Exception as e:
        print_error(f"Failed to start frontend: {e}")

def start_both():
    """Start both backend and frontend servers in separate processes"""
    print_header("Starting Full Stack Application")
    
    project_root = get_project_root()
    backend_dir = project_root / "backend"
    frontend_dir = project_root / "frontend"
    python_exe = get_python_executable()
    
    print_info("⚠ This will start both servers. Use separate terminals for better experience.")
    print_info("Starting backend...")
    
    # Start backend
    backend_process = subprocess.Popen(
        [python_exe, "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
        cwd=str(backend_dir)
    )
    
    time.sleep(2)  # Give backend time to start
    
    print_success("Backend started on http://localhost:8000")
    print_info("Starting frontend...")
    
    # Start frontend
    frontend_process = subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=str(frontend_dir)
    )
    
    time.sleep(2)
    print_success("Frontend started on http://localhost:3000")
    
    print_header("Full Stack Running!")
    print_info("Backend: http://localhost:8000")
    print_info("Frontend: http://localhost:3000")
    print_info("API Docs: http://localhost:8000/docs")
    print_warning("Press Ctrl+C to stop all servers\n")
    
    try:
        backend_process.wait()
        frontend_process.wait()
    except KeyboardInterrupt:
        print_warning("\nShutting down servers...")
        backend_process.terminate()
        frontend_process.terminate()
        backend_process.wait(timeout=5)
        frontend_process.wait(timeout=5)
        print_success("All servers stopped")

def main():
    """Main entry point"""
    parser = argparse.ArgumentParser(
        description="We-Job Project Startup Script",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python run.py                   # Start both backend and frontend
  python run.py --backend         # Start backend only
  python run.py --frontend        # Start frontend only
  python run.py --setup           # Initialize everything
        """
    )
    
    parser.add_argument(
        "--backend",
        action="store_true",
        help="Start backend server only"
    )
    parser.add_argument(
        "--frontend",
        action="store_true",
        help="Start frontend server only"
    )
    parser.add_argument(
        "--setup",
        action="store_true",
        help="Setup backend and frontend (install deps, create venv, etc.)"
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Check prerequisites only"
    )
    
    args = parser.parse_args()
    
    # Print welcome message
    print(f"\n{Colors.BOLD}{Colors.OKCYAN}")
    print("╔════════════════════════════════════════╗")
    print("║         We-Job Project Launcher        ║")
    print("╚════════════════════════════════════════╝")
    print(f"{Colors.ENDC}")
    
    # Check prerequisites
    if not check_prerequisites():
        print_error("Please install missing prerequisites")
        if platform.system() != "Windows":
            print_info("Run: brew install postgresql node python3")
        sys.exit(1)
    
    # Handle arguments
    if args.check:
        print_success("All prerequisites are installed!")
        sys.exit(0)
    
    if args.setup:
        if setup_backend() and setup_frontend():
            print_success("Setup completed successfully!")
        else:
            print_error("Setup failed!")
            sys.exit(1)
        sys.exit(0)
    
    if args.backend:
        start_backend()
    elif args.frontend:
        start_frontend()
    else:
        # Default: start both
        start_both()

if __name__ == "__main__":
    main()
