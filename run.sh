#!/bin/bash
# Code Analyzer Viewer 실행 스크립트

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Python 가상환경 확인/생성
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

# 프로젝트 경로 설정 (기본값)
PROJECT_PATH="${1:-/home/jh/PX4-v1.15.4}"

echo "========================================="
echo "  Code Analyzer Viewer"
echo "========================================="
echo "Project: $PROJECT_PATH"
echo "URL: http://localhost:5000"
echo "========================================="
echo ""

# Flask 앱 실행
python app.py "$PROJECT_PATH"
