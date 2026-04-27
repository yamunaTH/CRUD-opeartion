@echo off
REM ============================================
REM CRUD App with Ollama Mistral AI - Setup
REM ============================================

echo.
echo ======================================
echo   CRUD App + AI Chat Setup
echo ======================================
echo.

REM Check Python Installation
echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Python not found! Please install Python 3.8+
    pause
    exit /b 1
)
echo ✅ Python found

REM Create folder structure
echo.
echo Creating folder structure...
if not exist templates mkdir templates
if not exist static mkdir static
if not exist database mkdir database
echo ✅ Folders created

REM Create virtual environment
echo.
echo Creating Python virtual environment...
if exist venv (
    echo Virtual environment already exists, skipping...
) else (
    python -m venv venv
    echo ✅ Virtual environment created
)

REM Activate virtual environment
echo.
echo Activating virtual environment...
call venv\Scripts\activate.bat
echo ✅ Virtual environment activated

REM Install dependencies
echo.
echo Installing Python dependencies...
pip install --upgrade pip >nul 2>&1
pip install flask python-dotenv requests
echo ✅ Dependencies installed

REM Create .env file from template if needed
echo.
if exist .env (
    echo ✅ .env file already exists
) else (
    echo Creating .env file...
    (
        echo # Supabase Configuration
        echo SUPABASE_URL=https://your-project.supabase.co
        echo SUPABASE_KEY=your-anon-key
        echo.
        echo # Flask Configuration
        echo FLASK_ENV=development
    ) > .env
    echo ✅ .env file created (edit with your Supabase credentials)
)

REM Create requirements.txt
echo.
echo Generating requirements.txt...
pip freeze > requirements.txt
echo ✅ requirements.txt created

REM Check Ollama installation
echo.
echo Checking Ollama installation...
where ollama >nul 2>&1
if errorlevel 1 (
    echo ⚠️  WARNING: Ollama not found in PATH
    echo Please download and install Ollama from: https://ollama.ai
) else (
    echo ✅ Ollama found
    echo Checking if Ollama service is running...
    curl http://127.0.0.1:11434/api/tags >nul 2>&1
    if errorlevel 1 (
        echo ⚠️  Ollama service not running. Start it with: ollama serve
    ) else (
        echo ✅ Ollama service is running
    )
)

REM Final instructions
echo.
echo ======================================
echo   ✅ Setup Complete!
echo ======================================
echo.
echo Next Steps:
echo 1. Edit .env file with your Supabase credentials
echo 2. Start Ollama (if not already running):
echo    ollama serve
echo 3. Run the Flask app:
echo    python app.py
echo.
echo Then open http://127.0.0.1:5000 in your browser
echo.
pause

pause