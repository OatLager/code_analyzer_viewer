#!/usr/bin/env python3
"""
Code Analyzer Viewer - Flask Backend
프로젝트 기반 코드 분석 및 뷰어 애플리케이션
"""

import os
import json
import re
import pty
import select
import subprocess
import struct
import fcntl
import termios
import signal
import zipfile
import io
from pathlib import Path
from flask import Flask, render_template, jsonify, request, send_from_directory, send_file
from flask_socketio import SocketIO, emit

app = Flask(__name__)
app.config['SECRET_KEY'] = 'code-analyzer-secret'
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# 터미널 프로세스 관리 (terminalId -> {pid, fd, sid})
terminal_processes = {}

# 설정
CONFIG = {
    'project_root': None,
    'allowed_extensions': {'.c', '.cpp', '.h', '.hpp', '.py', '.json', '.md', '.txt'},
    'code_extensions': {'.c', '.cpp', '.h', '.hpp', '.py'},
}


def get_file_tree(path, prefix=''):
    """디렉토리 구조를 트리 형태로 반환"""
    items = []
    try:
        entries = sorted(os.listdir(path))
        dirs = [e for e in entries if os.path.isdir(os.path.join(path, e)) and not e.startswith('.')]
        files = [e for e in entries if os.path.isfile(os.path.join(path, e))]

        for d in dirs:
            full_path = os.path.join(path, d)
            rel_path = os.path.relpath(full_path, CONFIG['project_root'])
            items.append({
                'name': d,
                'path': rel_path,
                'type': 'directory',
                'children': []  # Lazy loading
            })

        for f in files:
            ext = os.path.splitext(f)[1].lower()
            if ext in CONFIG['allowed_extensions']:
                full_path = os.path.join(path, f)
                rel_path = os.path.relpath(full_path, CONFIG['project_root'])
                items.append({
                    'name': f,
                    'path': rel_path,
                    'type': 'file',
                    'ext': ext
                })
    except PermissionError:
        pass

    return items


def find_description_folder(file_path):
    """파일에 대응하는 description 폴더 경로 찾기"""
    dir_path = os.path.dirname(file_path)
    file_name = os.path.basename(file_path)
    file_name_safe = file_name.replace('.', '_')
    desc_path = os.path.join(dir_path, 'description', file_name_safe)
    return desc_path


def get_analysis_files(file_path):
    """파일에 대한 분석 파일 목록 가져오기"""
    desc_path = find_description_folder(file_path)
    full_desc_path = os.path.join(CONFIG['project_root'], desc_path)

    result = {'func': [], 'var': []}

    # func 폴더 확인
    func_path = os.path.join(full_desc_path, 'func')
    if os.path.exists(func_path):
        for f in os.listdir(func_path):
            if f.endswith('.json'):
                result['func'].append({
                    'name': f,
                    'path': os.path.join(desc_path, 'func', f)
                })
            elif f.endswith('.md'):
                result['func'].append({
                    'name': f,
                    'path': os.path.join(desc_path, 'func', f),
                    'type': 'list'
                })

    # var 폴더 확인
    var_path = os.path.join(full_desc_path, 'var')
    if os.path.exists(var_path):
        for f in os.listdir(var_path):
            if f.endswith('.json'):
                result['var'].append({
                    'name': f,
                    'path': os.path.join(desc_path, 'var', f)
                })

    return result


def extract_functions_from_code(code_content, file_ext):
    """코드에서 함수 정의 추출"""
    functions = []
    lines = code_content.split('\n')

    if file_ext in ['.c', '.cpp', '.h', '.hpp']:
        # C/C++ 함수 패턴
        func_pattern = re.compile(
            r'^[\s]*((?:static|inline|virtual|const|constexpr|explicit|override)*[\s]*)'
            r'([\w:*&<>\s]+?)\s+'
            r'([\w:~]+)\s*\(([^)]*)\)\s*(const)?\s*(?:override)?\s*(?:=\s*\w+)?\s*[{;]',
            re.MULTILINE
        )

        for i, line in enumerate(lines, 1):
            # 간단한 함수 시그니처 감지
            if '(' in line and ')' in line and not line.strip().startswith('//'):
                # 함수 정의 또는 선언인지 확인
                stripped = line.strip()
                if not stripped.startswith('#') and not stripped.startswith('if') and not stripped.startswith('while') and not stripped.startswith('for'):
                    match = re.search(r'([\w~]+)\s*\([^)]*\)', line)
                    if match:
                        func_name = match.group(1)
                        if func_name not in ['if', 'while', 'for', 'switch', 'catch', 'sizeof', 'return']:
                            functions.append({
                                'name': func_name,
                                'line': i,
                                'signature': stripped[:100]
                            })

    return functions


def extract_variables_from_code(code_content, file_ext):
    """코드에서 변수 정의 추출"""
    variables = []
    lines = code_content.split('\n')
    in_class = False
    class_name = None
    access_level = 'public'

    if file_ext in ['.c', '.cpp', '.h', '.hpp']:
        for i, line in enumerate(lines, 1):
            stripped = line.strip()

            # 클래스/구조체 시작 감지
            if re.match(r'^(class|struct)\s+(\w+)', stripped):
                match = re.match(r'^(class|struct)\s+(\w+)', stripped)
                in_class = True
                class_name = match.group(2)
                access_level = 'private' if match.group(1) == 'class' else 'public'

            # 접근 지정자 감지
            if in_class:
                if stripped.startswith('public:'):
                    access_level = 'public'
                elif stripped.startswith('private:'):
                    access_level = 'private'
                elif stripped.startswith('protected:'):
                    access_level = 'protected'

            # 변수 선언 패턴 (간단한 버전)
            if in_class and ';' in stripped and '(' not in stripped and not stripped.startswith('//'):
                # 멤버 변수로 추정
                var_match = re.search(r'([\w<>:*&\s]+)\s+(_?\w+)\s*(?:=|{|\[|;)', stripped)
                if var_match:
                    var_type = var_match.group(1).strip()
                    var_name = var_match.group(2)
                    if var_name and not var_name.startswith('//'):
                        variables.append({
                            'name': var_name,
                            'line': i,
                            'type': var_type,
                            'access': access_level,
                            'class': class_name
                        })

    return variables


@app.route('/')
def index():
    """메인 페이지"""
    return render_template('index.html')


@app.route('/api/set_project', methods=['POST'])
def set_project():
    """프로젝트 경로 설정"""
    data = request.json
    path = data.get('path', '')

    if os.path.isdir(path):
        CONFIG['project_root'] = os.path.abspath(path)
        return jsonify({'success': True, 'path': CONFIG['project_root']})
    else:
        return jsonify({'success': False, 'error': 'Invalid path'}), 400


@app.route('/api/get_tree')
def get_tree():
    """프로젝트 트리 가져오기"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set'}), 400

    path = request.args.get('path', '')
    if path:
        full_path = os.path.join(CONFIG['project_root'], path)
    else:
        full_path = CONFIG['project_root']

    if not os.path.exists(full_path):
        return jsonify({'error': 'Path not found'}), 404

    tree = get_file_tree(full_path)
    return jsonify(tree)


@app.route('/api/get_file')
def get_file():
    """파일 내용 가져오기"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set'}), 400

    file_path = request.args.get('path', '')
    full_path = os.path.join(CONFIG['project_root'], file_path)

    if not os.path.exists(full_path):
        return jsonify({'error': 'File not found'}), 404

    try:
        with open(full_path, 'r', encoding='utf-8', errors='replace') as f:
            content = f.read()

        ext = os.path.splitext(file_path)[1].lower()

        # 분석 파일 목록 가져오기
        analysis = get_analysis_files(file_path)

        # 함수/변수 추출 (코드 파일인 경우)
        functions = []
        variables = []
        if ext in CONFIG['code_extensions']:
            functions = extract_functions_from_code(content, ext)
            variables = extract_variables_from_code(content, ext)

        return jsonify({
            'content': content,
            'path': file_path,
            'ext': ext,
            'analysis': analysis,
            'functions': functions,
            'variables': variables
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/get_analysis')
def get_analysis():
    """분석 JSON 파일 가져오기"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set'}), 400

    file_path = request.args.get('path', '')
    full_path = os.path.join(CONFIG['project_root'], file_path)

    if not os.path.exists(full_path):
        return jsonify({'error': 'Analysis file not found'}), 404

    try:
        with open(full_path, 'r', encoding='utf-8') as f:
            if file_path.endswith('.json'):
                data = json.load(f)
            else:
                data = {'content': f.read(), 'type': 'markdown'}

        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/analyze', methods=['POST'])
def analyze():
    """파일 또는 선택 항목 분석 (시뮬레이션 - 실제로는 /decfunc 호출 필요)"""
    data = request.json
    file_path = data.get('file_path', '')
    analysis_type = data.get('type', 'all')  # 'func', 'var', 'all'
    selected_item = data.get('selected_item')  # 특정 함수/변수 선택 시

    # 여기서는 분석 명령어를 생성하여 반환
    # 실제 분석은 Claude Code를 통해 수행

    commands = []

    if analysis_type in ['func', 'all']:
        if selected_item:
            commands.append(f'/decfunc {selected_item["name"]}')
        else:
            commands.append(f'/decfunc {file_path} -file')

    if analysis_type in ['var', 'all']:
        commands.append(f'/decfunc {file_path} -var')

    return jsonify({
        'commands': commands,
        'message': '다음 명령어를 Claude Code에서 실행하세요:'
    })


@app.route('/api/get_analysis_list')
def get_analysis_list():
    """분석된 함수/변수 목록 가져오기"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set'}), 400

    file_path = request.args.get('path', '')
    analysis = get_analysis_files(file_path)
    desc_path = find_description_folder(file_path)

    result = {'functions': [], 'variables': []}

    # 먼저 함수리스트.json 파일 찾기 (새 형식)
    func_list_found = False
    for f in analysis.get('func', []):
        if '함수리스트.json' in f['name']:
            full_path = os.path.join(CONFIG['project_root'], f['path'])
            if os.path.exists(full_path):
                try:
                    with open(full_path, 'r', encoding='utf-8') as file:
                        data = json.load(file)
                        if 'functions' in data:
                            func_list_found = True
                            for func in data['functions']:
                                json_file = func.get('json_file')
                                result['functions'].append({
                                    'name': func.get('name', ''),
                                    'line': func.get('line', ''),
                                    'type': func.get('type', ''),
                                    'category': func.get('category', ''),
                                    'access_level': func.get('access_level', ''),
                                    'file': os.path.join(desc_path, 'func', json_file) if json_file else None,
                                    'is_definition': json_file is not None
                                })
                except:
                    pass
            break

    # 함수리스트.json이 없으면 개별 JSON 파일들에서 읽기 (기존 형식 호환)
    if not func_list_found:
        for f in analysis.get('func', []):
            if f['name'].endswith('.json') and '함수리스트' not in f['name'] and '변수리스트' not in f['name']:
                full_path = os.path.join(CONFIG['project_root'], f['path'])
                if os.path.exists(full_path):
                    try:
                        with open(full_path, 'r', encoding='utf-8') as file:
                            data = json.load(file)
                            result['functions'].append({
                                'name': data.get('name', f['name'].replace('.json', '')),
                                'line': data.get('code_line', ''),
                                'type': data.get('type', ''),
                                'category': data.get('category', ''),
                                'access_level': data.get('access_level', ''),
                                'file': f['path'],
                                'is_definition': True
                            })
                    except:
                        pass

    # var JSON 파일 읽기 (현재 파일에 선언된 변수만)
    for f in analysis.get('var', []):
        if f['name'].endswith('.json'):
            full_path = os.path.join(CONFIG['project_root'], f['path'])
            if os.path.exists(full_path):
                try:
                    with open(full_path, 'r', encoding='utf-8') as file:
                        data = json.load(file)
                        if 'variables' in data:
                            for var in data['variables']:
                                result['variables'].append({
                                    'name': var.get('name', ''),
                                    'line': var.get('code_line', ''),
                                    'type': var.get('type', ''),
                                    'summary': var.get('summary', ''),
                                    'scope': var.get('scope', ''),
                                    'field_type': var.get('field_type', '')
                                })
                except:
                    pass

    return jsonify(result)


# ==================== 터미널 WebSocket 핸들러 ====================

def set_terminal_size(fd, rows, cols):
    """터미널 크기 설정"""
    size = struct.pack('HHHH', rows, cols, 0, 0)
    fcntl.ioctl(fd, termios.TIOCSWINSZ, size)


def read_and_forward_pty_output(terminal_id, sid):
    """PTY 출력을 읽어서 클라이언트로 전송"""
    max_read_bytes = 1024 * 20
    while terminal_id in terminal_processes:
        proc_info = terminal_processes.get(terminal_id)
        if not proc_info:
            break

        fd = proc_info['fd']
        try:
            (data_ready, _, _) = select.select([fd], [], [], 0.1)
            if data_ready:
                output = os.read(fd, max_read_bytes).decode('utf-8', errors='replace')
                socketio.emit('terminal_output', {'terminalId': terminal_id, 'output': output}, room=sid)
        except OSError:
            break
        except Exception as e:
            print(f"Terminal read error: {e}")
            break


@socketio.on('connect')
def handle_connect():
    """클라이언트 연결"""
    print(f"Client connected: {request.sid}")


@socketio.on('disconnect')
def handle_disconnect():
    """클라이언트 연결 해제"""
    sid = request.sid
    print(f"Client disconnected: {sid}")

    # 해당 클라이언트의 모든 터미널 프로세스 정리
    terminals_to_remove = [tid for tid, info in terminal_processes.items() if info.get('sid') == sid]
    for terminal_id in terminals_to_remove:
        proc_info = terminal_processes.pop(terminal_id, None)
        if proc_info:
            try:
                os.kill(proc_info['pid'], signal.SIGTERM)
                os.close(proc_info['fd'])
            except:
                pass


@socketio.on('start_terminal')
def handle_start_terminal(data=None):
    """터미널 시작"""
    sid = request.sid
    terminal_id = data.get('terminalId') if data else None

    if not terminal_id:
        return

    # 이미 해당 터미널이 있으면 종료
    if terminal_id in terminal_processes:
        return

    # 작업 디렉토리 설정
    cwd = CONFIG.get('project_root') or os.path.expanduser('~')

    # PTY 생성
    pid, fd = pty.fork()

    if pid == 0:
        # 자식 프로세스 - 셸 실행
        os.chdir(cwd)
        env = os.environ.copy()
        env['TERM'] = 'xterm-256color'
        os.execvpe('/bin/bash', ['/bin/bash'], env)
    else:
        # 부모 프로세스
        terminal_processes[terminal_id] = {
            'pid': pid,
            'fd': fd,
            'sid': sid
        }

        # 초기 크기 설정
        rows = data.get('rows', 24) if data else 24
        cols = data.get('cols', 80) if data else 80
        set_terminal_size(fd, rows, cols)

        # 출력 읽기 스레드 시작
        socketio.start_background_task(read_and_forward_pty_output, terminal_id, sid)

        emit('terminal_started', {'terminalId': terminal_id})


@socketio.on('terminal_input')
def handle_terminal_input(data):
    """터미널 입력 처리"""
    terminal_id = data.get('terminalId')
    if not terminal_id or terminal_id not in terminal_processes:
        return

    proc_info = terminal_processes[terminal_id]
    try:
        os.write(proc_info['fd'], data['input'].encode('utf-8'))
    except OSError:
        pass


@socketio.on('terminal_resize')
def handle_terminal_resize(data):
    """터미널 크기 변경"""
    terminal_id = data.get('terminalId')
    if not terminal_id or terminal_id not in terminal_processes:
        return

    proc_info = terminal_processes[terminal_id]
    try:
        set_terminal_size(proc_info['fd'], data['rows'], data['cols'])
    except:
        pass


@socketio.on('stop_terminal')
def handle_stop_terminal(data=None):
    """터미널 종료"""
    terminal_id = data.get('terminalId') if data else None
    if terminal_id and terminal_id in terminal_processes:
        proc_info = terminal_processes.pop(terminal_id)
        try:
            os.kill(proc_info['pid'], signal.SIGTERM)
            os.close(proc_info['fd'])
        except:
            pass
        emit('terminal_stopped', {'terminalId': terminal_id})


# ==================== SDD Generator API ====================

def find_description_folders(project_root):
    """프로젝트 내 description 폴더가 있는 모든 폴더 찾기"""
    folders = []

    for root, dirs, files in os.walk(project_root):
        if 'description' in dirs:
            desc_path = os.path.join(root, 'description')
            # description 폴더 내 파일 폴더 개수 세기
            try:
                file_folders = [d for d in os.listdir(desc_path) if os.path.isdir(os.path.join(desc_path, d))]
                folders.append({
                    'name': os.path.relpath(root, project_root),
                    'path': os.path.relpath(root, project_root),
                    'file_count': len(file_folders)
                })
            except:
                pass

    return folders


def get_sdd_files(folder_path, project_root):
    """특정 폴더의 description 내 분석된 파일 목록 가져오기"""
    files = []
    desc_path = os.path.join(project_root, folder_path, 'description')

    if not os.path.exists(desc_path):
        return files

    for file_folder in sorted(os.listdir(desc_path)):
        file_folder_path = os.path.join(desc_path, file_folder)
        if not os.path.isdir(file_folder_path):
            continue

        func_count = 0
        var_count = 0

        # func 폴더에서 JSON 파일 개수
        func_path = os.path.join(file_folder_path, 'func')
        if os.path.exists(func_path):
            func_count = len([f for f in os.listdir(func_path) if f.endswith('.json') and '함수리스트' not in f])

        # var 폴더에서 변수 개수
        var_path = os.path.join(file_folder_path, 'var')
        if os.path.exists(var_path):
            for f in os.listdir(var_path):
                if f.endswith('.json'):
                    try:
                        with open(os.path.join(var_path, f), 'r', encoding='utf-8') as vf:
                            data = json.load(vf)
                            if 'variables' in data:
                                var_count += len([v for v in data['variables'] if v.get('access_level') == 'private'])
                    except:
                        pass

        files.append({
            'name': file_folder,
            'func_count': func_count,
            'var_count': var_count
        })

    return files


def collect_sdd_data(folder_path, selected_files, project_root):
    """선택된 파일들의 func/var 데이터 수집"""
    desc_path = os.path.join(project_root, folder_path, 'description')

    all_functions = []
    all_variables = []

    for file_name in selected_files:
        file_folder_path = os.path.join(desc_path, file_name)
        if not os.path.exists(file_folder_path):
            continue

        # func 데이터 로드
        func_path = os.path.join(file_folder_path, 'func')
        if os.path.exists(func_path):
            for f in sorted(os.listdir(func_path)):
                if f.endswith('.json') and '함수리스트' not in f:
                    try:
                        with open(os.path.join(func_path, f), 'r', encoding='utf-8') as ff:
                            data = json.load(ff)
                            data['source_file'] = file_name
                            all_functions.append(data)
                    except:
                        pass

        # var 데이터 로드
        var_path = os.path.join(file_folder_path, 'var')
        if os.path.exists(var_path):
            for f in os.listdir(var_path):
                if f.endswith('.json'):
                    try:
                        with open(os.path.join(var_path, f), 'r', encoding='utf-8') as vf:
                            data = json.load(vf)
                            if 'variables' in data:
                                for var in data['variables']:
                                    if var.get('access_level') == 'private':
                                        var['source_file'] = file_name
                                        all_variables.append(var)
                    except:
                        pass

    # code_line 기준 정렬
    all_functions.sort(key=lambda x: (x.get('source_file', ''), int(x.get('code_line', 0))))
    all_variables.sort(key=lambda x: (x.get('source_file', ''), int(x.get('code_line', 0))))

    return all_functions, all_variables


@app.route('/api/sdd/folders')
def get_sdd_folders():
    """description 폴더가 있는 폴더 목록"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set', 'folders': []}), 400

    folders = find_description_folders(CONFIG['project_root'])
    return jsonify({'folders': folders})


@app.route('/api/sdd/files')
def get_sdd_files_api():
    """특정 폴더의 분석된 파일 목록"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set', 'files': []}), 400

    folder_path = request.args.get('path', '')
    files = get_sdd_files(folder_path, CONFIG['project_root'])
    return jsonify({'files': files})


@app.route('/api/sdd/export', methods=['POST'])
def export_sdd_data():
    """SDD 데이터 내보내기"""
    if not CONFIG['project_root']:
        return jsonify({'error': 'Project not set'}), 400

    data = request.json
    folder_path = data.get('folder_path', '')
    selected_files = data.get('selected_files', [])
    title = data.get('title', 'SDD_문서')

    functions, variables = collect_sdd_data(folder_path, selected_files, CONFIG['project_root'])

    sdd_data = {
        'title': title,
        'project_root': CONFIG['project_root'],
        'source_folder': folder_path,
        'selected_files': selected_files,
        'functions': functions,
        'variables': variables,
        'summary': {
            'file_count': len(selected_files),
            'function_count': len(functions),
            'variable_count': len(variables)
        }
    }

    return jsonify({'success': True, 'sdd_data': sdd_data})


@app.route('/api/sdd/script')
def download_sdd_script():
    """Windows용 한글 생성 스크립트 다운로드"""
    script_content = '''#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SDD 한글 문서 생성기 (Windows용)
웹앱에서 내보낸 JSON 파일을 읽어 한글 문서를 생성합니다.

사용법:
1. 웹앱에서 JSON 파일 내보내기
2. 이 스크립트를 실행하고 JSON 파일 선택
3. 한글 문서가 자동 생성됨

필요 라이브러리: pyhwpx (pip install pyhwpx)
한글 2024 이상 버전 필요
"""

import json
import os
import sys
import time
import tkinter as tk
from tkinter import ttk, filedialog, messagebox

try:
    from pyhwpx import Hwp
except ImportError:
    print("pyhwpx 라이브러리가 필요합니다. pip install pyhwpx로 설치하세요.")
    sys.exit(1)


class SDDHwpGenerator:
    def __init__(self):
        self.hwpx = None
        # 템플릿 파일 경로 (스크립트와 같은 폴더에 있어야 함)
        self.script_dir = os.path.dirname(os.path.abspath(__file__))
        self.template_list = os.path.join(self.script_dir, "SDD_함수목록.hwp")
        self.template_detail = os.path.join(self.script_dir, "SDD_함수내역.hwp")

    def run(self):
        """GUI 실행"""
        root = tk.Tk()
        root.title("SDD 한글 문서 생성기")
        root.geometry("500x300")
        root.resizable(False, False)

        # 중앙 배치
        root.update_idletasks()
        x = (root.winfo_screenwidth() // 2) - (250)
        y = (root.winfo_screenheight() // 2) - (150)
        root.geometry(f'+{x}+{y}')

        # JSON 파일 선택
        json_var = tk.StringVar()
        save_var = tk.StringVar()

        ttk.Label(root, text="1. JSON 파일 선택 (웹앱에서 내보낸 파일)").pack(pady=(20, 5), padx=20, anchor='w')
        json_frame = ttk.Frame(root)
        json_frame.pack(fill=tk.X, padx=20)
        ttk.Entry(json_frame, textvariable=json_var, width=50).pack(side=tk.LEFT, fill=tk.X, expand=True)
        ttk.Button(json_frame, text="Browse", command=lambda: json_var.set(
            filedialog.askopenfilename(filetypes=[("JSON files", "*.json")])
        )).pack(side=tk.RIGHT, padx=(5, 0))

        ttk.Label(root, text="2. 저장 경로 선택").pack(pady=(15, 5), padx=20, anchor='w')
        save_frame = ttk.Frame(root)
        save_frame.pack(fill=tk.X, padx=20)
        ttk.Entry(save_frame, textvariable=save_var, width=50).pack(side=tk.LEFT, fill=tk.X, expand=True)
        ttk.Button(save_frame, text="Browse", command=lambda: save_var.set(
            filedialog.askdirectory()
        )).pack(side=tk.RIGHT, padx=(5, 0))

        # 진행 상황
        progress_label = ttk.Label(root, text="")
        progress_label.pack(pady=(20, 5))
        progress_bar = ttk.Progressbar(root, length=400, mode='determinate')
        progress_bar.pack(pady=5)

        def generate():
            json_path = json_var.get()
            save_path = save_var.get()

            if not json_path or not os.path.exists(json_path):
                messagebox.showerror("오류", "JSON 파일을 선택하세요.")
                return
            if not save_path:
                messagebox.showerror("오류", "저장 경로를 선택하세요.")
                return
            if not os.path.exists(self.template_list):
                messagebox.showerror("오류", f"템플릿 파일을 찾을 수 없습니다:\\n{self.template_list}")
                return
            if not os.path.exists(self.template_detail):
                messagebox.showerror("오류", f"템플릿 파일을 찾을 수 없습니다:\\n{self.template_detail}")
                return

            try:
                with open(json_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)

                self.generate_hwp(data, save_path, progress_label, progress_bar, root)
                messagebox.showinfo("완료", f"한글 문서가 생성되었습니다!")

            except Exception as e:
                messagebox.showerror("오류", f"생성 중 오류 발생:\\n{str(e)}")

        ttk.Button(root, text="한글 문서 생성", command=generate).pack(pady=20)
        root.mainloop()

    def generate_hwp(self, data, save_path, progress_label, progress_bar, root):
        """한글 문서 생성"""
        title = data.get('title', 'SDD_문서')
        functions = data.get('functions', [])
        variables = data.get('variables', [])

        if not functions and not variables:
            raise Exception("함수 또는 변수 데이터가 없습니다.")

        progress_label.config(text="한글 문서 생성 중...")
        progress_bar['value'] = 0
        root.update()

        # 한글 문서 생성
        self.hwpx = Hwp(new=True, visible=False)

        # Step 1: 변수/함수 목록
        progress_label.config(text="변수/함수 목록 작성 중...")
        root.update()

        self.hwpx.insert_file(self.template_list)
        self.hwpx.insert_text(f"{title} 변수/함수 목록")

        self.hwpx.get_into_nth_table(0)
        self.hwpx.ShapeObjTableSelCell()
        self.hwpx.TableRightCell()
        self.hwpx.TableLowerCell()

        # 변수 목록 작성
        if variables:
            for i, var in enumerate(variables):
                var_type = var.get('type', '-')
                field = var.get('field_type', '').replace('(class)', '').replace('(struct)', '').replace('(namespace)', '')
                name = var.get('name', '-')
                summary = var.get('summary', '-')

                if i >= len(variables) - 2:
                    self.hwpx.insert_text(f"{var_type}")
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{field}::{name}" if field else name)
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{summary}")
                    self.hwpx.TableLeftCell()
                    self.hwpx.TableLeftCell()
                    self.hwpx.TableLowerCell()
                    if i == len(variables) - 1:
                        if len(variables) == 1:
                            self.hwpx.TableLowerCell()
                        break
                else:
                    self.hwpx.insert_text(f"{var_type}")
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{field}::{name}" if field else name)
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{summary}")
                    self.hwpx.TableAppendRow()
                    self.hwpx.TableLeftCell()
                    self.hwpx.TableLeftCell()
        else:
            self.hwpx.TableLowerCell()
            self.hwpx.TableLowerCell()

        progress_bar['value'] = 20
        root.update()

        # 함수 목록 작성
        if functions:
            for i, func in enumerate(functions):
                func_type = func.get('type', '-') or '-'
                if func_type == '__':
                    func_type = '-'
                field = func.get('field_type', '').replace('(class)', '').replace('(struct)', '').replace('(namespace)', '')
                name = func.get('name', '-')
                summary = func.get('summary', '-')

                if i >= len(functions) - 2:
                    self.hwpx.insert_text(f"{func_type}")
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{field}::{name}" if field else name)
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{summary}")
                    self.hwpx.TableLeftCell()
                    self.hwpx.TableLeftCell()
                    self.hwpx.TableLowerCell()
                    if i == len(functions) - 1:
                        break
                else:
                    self.hwpx.insert_text(f"{func_type}")
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{field}::{name}" if field else name)
                    self.hwpx.TableRightCell()
                    self.hwpx.insert_text(f"{summary}")
                    self.hwpx.TableAppendRow()
                    self.hwpx.TableLeftCell()
                    self.hwpx.TableLeftCell()

            # 표 캡션
            self.hwpx.get_into_table_caption()
            self.hwpx.move_pos(14)
            self.hwpx.insert_text(f" {title} 변수/함수 목록")

        progress_bar['value'] = 40
        root.update()

        # Step 2: 함수 내역
        if functions:
            for i, func in enumerate(functions):
                progress_label.config(text=f"함수 내역 작성 중: {func.get('name', '')} ({i+1}/{len(functions)})")
                progress_bar['value'] = 40 + (i / len(functions)) * 55
                root.update()

                self.hwpx.MoveDocEnd()
                self.hwpx.BreakPage()
                time.sleep(0.1)

                self.hwpx.insert_file(self.template_detail)

                field = func.get('field_type', '').replace('(class)', '').replace('(struct)', '').replace('(namespace)', '')
                name = func.get('name', '')
                self.hwpx.insert_text(f" {field}::{name}() 함수" if field else f"{name}() 함수")

                self.hwpx.get_into_nth_table(i + 1)
                self.hwpx.ShapeObjTableSelCell()

                # 기능
                self.hwpx.TableRightCell()
                self.hwpx.insert_text(func.get('summary', '-'))

                # 모함수명
                self.hwpx.TableLowerCell()
                callers = func.get('function_callers', [])
                if callers:
                    if isinstance(callers, list):
                        for j, caller in enumerate(callers):
                            self.hwpx.insert_text(caller)
                            if j < len(callers) - 1:
                                self.hwpx.insert_text(",")
                                self.hwpx.BreakPara()
                    else:
                        self.hwpx.insert_text(str(callers))

                # 소스파일명
                self.hwpx.TableRightCell()
                self.hwpx.TableRightCell()
                self.hwpx.insert_text(os.path.basename(func.get('file_name', '-')))

                # 출력
                self.hwpx.TableLowerCell()
                func_type = func.get('type', '-') or '-'
                if func_type == '__':
                    func_type = '-'
                self.hwpx.insert_text(func_type)

                # 입력
                self.hwpx.TableLeftCell()
                self.hwpx.TableLeftCell()
                input_params = func.get('input', '')
                if input_params:
                    for j, param in enumerate(input_params.split(',')):
                        self.hwpx.insert_text(param.strip())
                        if j < len(input_params.split(',')) - 1:
                            self.hwpx.insert_text(",")
                            self.hwpx.BreakPara()

                # 처리
                self.hwpx.TableLowerCell()
                self.hwpx.TableLowerCell()
                flow_desc = func.get('flow_description', [])
                if flow_desc:
                    if isinstance(flow_desc, list):
                        for line in flow_desc:
                            self.hwpx.insert_text(line)
                            self.hwpx.BreakPara()
                    else:
                        for line in str(flow_desc).split('\\n'):
                            self.hwpx.insert_text(line)
                            self.hwpx.BreakPara()

                # 표 캡션
                self.hwpx.get_into_table_caption()
                self.hwpx.move_pos(14)
                self.hwpx.insert_text(f" {field}::{name}() 함수 내역" if field else f" {name}() 함수 내역")

        # 저장
        self.hwpx.MoveDocBegin()
        output_file = os.path.join(save_path, f"{title}.hwp")
        self.hwpx.SaveAs(output_file)
        time.sleep(1)
        self.hwpx.clear()

        progress_bar['value'] = 100
        progress_label.config(text="완료!")
        root.update()


if __name__ == "__main__":
    generator = SDDHwpGenerator()
    generator.run()
'''

    from flask import Response
    return Response(
        script_content,
        mimetype='text/x-python',
        headers={'Content-Disposition': 'attachment; filename=gen_sdd_hwp.py'}
    )


if __name__ == '__main__':
    import sys

    # 커맨드라인에서 프로젝트 경로 받기
    if len(sys.argv) > 1:
        project_path = sys.argv[1]
        if os.path.isdir(project_path):
            CONFIG['project_root'] = os.path.abspath(project_path)
            print(f"Project root set to: {CONFIG['project_root']}")

    print("Starting Code Analyzer Viewer...")
    print("Open http://localhost:5000 in your browser")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000, allow_unsafe_werkzeug=True)
