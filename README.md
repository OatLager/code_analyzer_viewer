# Code Analyzer Viewer

VS Code 스타일의 코드 분석 및 뷰어 웹 애플리케이션

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-2.0+-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## Features

- **파일 탐색기**: 프로젝트 디렉토리 트리 탐색
- **코드 뷰어**: 구문 강조(Syntax Highlighting)가 적용된 코드 보기
- **함수/변수 분석**: JSON 기반 분석 결과 표시
- **다중 터미널**: VS Code 스타일의 탭 기반 터미널 (추가/삭제/전환)
- **SDD 문서 생성**: 한글(HWP) 문서 생성을 위한 JSON 내보내기

## Screenshots

### 메인 화면
- 좌측: 파일 탐색기 + 함수/변수 Outline
- 중앙: 코드 뷰어 + 터미널
- 우측: 분석 결과 상세 정보

## Installation

### Requirements

- Python 3.8+
- Linux/WSL (터미널 기능은 PTY 사용)

### Setup

```bash
# 저장소 클론
git clone https://github.com/YOUR_USERNAME/code-analyzer-viewer.git
cd code-analyzer-viewer

# 가상환경 생성 (권장)
python3 -m venv venv
source venv/bin/activate

# 의존성 설치
pip install -r requirements.txt
```

## Usage

### 서버 실행

```bash
# 기본 실행
python app.py

# 프로젝트 경로 지정
python app.py /path/to/your/project
```

브라우저에서 `http://localhost:5000` 접속

### 단축키

| 단축키 | 기능 |
|--------|------|
| `Ctrl + `` | 터미널 패널 토글 |
| `Ctrl + Shift + `` | 새 터미널 추가 |

## How to Use

### 1. 프로젝트 로드
1. 상단의 프로젝트 경로 입력창에 경로 입력
2. "프로젝트 로드" 버튼 클릭
3. 좌측 패널에서 파일 트리 확인

### 2. 코드 탐색
1. 파일 트리에서 파일 클릭
2. 중앙 코드 뷰어에서 코드 확인
3. 라인 번호 클릭으로 라인 선택 (Ctrl+클릭으로 다중 선택)

### 3. 분석 실행
1. 코드 뷰어 상단의 분석 버튼 클릭
   - Functions: 파일의 모든 함수 분석
   - Variables: 파일의 모든 변수 분석
   - Analyze All: 함수 + 변수 모두 분석
2. 표시된 명령어를 Claude Code에서 실행
3. 분석 완료 후 새로고침하여 결과 확인

### 4. 분석 결과 확인
1. 좌측 하단의 "Functions"/"Variables" 탭 전환
2. 목록에서 항목 클릭하면 해당 라인으로 이동
3. 우측 패널에서 상세 분석 결과 확인

### 5. 터미널 사용
1. 터미널 버튼 클릭 또는 `Ctrl + `` 단축키
2. `+` 버튼으로 새 터미널 추가
3. 탭 클릭으로 터미널 전환
4. 탭의 `x` 버튼으로 개별 터미널 닫기

### 6. SDD 문서 생성
1. "SDD 문서 생성" 버튼 클릭
2. 분석된 폴더 선택
3. 포함할 파일 선택
4. JSON 내보내기
5. Windows에서 `gen_sdd_hwp.py` 스크립트로 한글 문서 생성

## Project Structure

```
code_analyzer_viewer/
├── app.py                 # Flask 백엔드 서버
├── requirements.txt       # Python 의존성
├── README.md
├── static/
│   ├── css/
│   │   └── style.css      # VS Code Dark+ 스타일 CSS
│   └── js/
│       └── app.js         # 프론트엔드 JavaScript
└── templates/
    └── index.html         # 메인 HTML 템플릿
```

## Analysis Data Format

코드 분석 결과는 소스 파일과 같은 디렉토리의 `description/` 폴더에 JSON 형식으로 저장됩니다:

```
src/modules/example/
├── example.cpp
└── description/
    └── example_cpp/
        ├── func/
        │   ├── example_cpp_함수리스트.json
        │   └── function_name.json
        └── var/
            └── example_cpp_변수리스트.json
```

### 함수 분석 JSON 형식

```json
{
  "name": "functionName",
  "type": "void",
  "input": "int param1, const char* param2",
  "summary": "함수 요약 설명",
  "flow_description": [
    "1. 첫 번째 단계",
    "2. 두 번째 단계"
  ],
  "function_callers": ["caller1", "caller2"],
  "code_line": 42,
  "file_name": "example.cpp"
}
```

## Technologies

- **Backend**: Flask, Flask-SocketIO
- **Frontend**: Vanilla JavaScript, xterm.js
- **Styling**: Custom CSS (VS Code Dark+ theme)
- **Syntax Highlighting**: highlight.js

## License

MIT License

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
