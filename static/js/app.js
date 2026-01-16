/**
 * Code Analyzer Viewer - Frontend JavaScript
 */

class CodeAnalyzerViewer {
    constructor() {
        this.currentFile = null;
        this.currentAnalysis = null;
        this.selectedLines = new Set();
        this.functionsData = [];
        this.variablesData = [];

        // 터미널 관련 (다중 터미널 지원)
        this.terminals = new Map(); // terminalId -> {terminal, fitAddon, container}
        this.activeTerminalId = null;
        this.terminalCounter = 0;
        this.socket = null;
        this.terminalOpen = false;

        this.init();
    }

    init() {
        this.bindElements();
        this.bindEvents();
        this.checkDefaultProject();
        this.initSocket();
    }

    bindElements() {
        // 프로젝트 관련
        this.projectPathInput = document.getElementById('projectPath');
        this.loadProjectBtn = document.getElementById('loadProject');
        this.projectStatus = document.getElementById('projectStatus');

        // 파일 트리
        this.fileTree = document.getElementById('fileTree');

        // 코드 뷰어
        this.currentFileLabel = document.getElementById('currentFile');
        this.lineNumbers = document.getElementById('lineNumbers');
        this.codeViewer = document.getElementById('codeViewer');
        this.selectionInfo = document.getElementById('selectionInfo');
        this.fileInfo = document.getElementById('fileInfo');

        // 분석 버튼
        this.analyzeFuncBtn = document.getElementById('analyzeFunc');
        this.analyzeVarBtn = document.getElementById('analyzeVar');
        this.analyzeAllBtn = document.getElementById('analyzeAll');

        // 분석 목록
        this.functionsList = document.getElementById('functionsList');
        this.variablesList = document.getElementById('variablesList');
        this.tabs = document.querySelectorAll('.tab');

        // 분석 결과
        this.analysisResult = document.getElementById('analysisResult');
        this.closeAnalysisBtn = document.getElementById('closeAnalysis');

        // 모달
        this.commandModal = document.getElementById('commandModal');
        this.commandList = document.getElementById('commandList');

        // 터미널
        this.terminalPanel = document.getElementById('terminalPanel');
        this.terminalTabs = document.getElementById('terminalTabs');
        this.terminalContainers = document.getElementById('terminalContainers');
        this.toggleTerminalBtn = document.getElementById('toggleTerminal');
        this.terminalAddBtn = document.getElementById('terminalAdd');
        this.terminalCloseAllBtn = document.getElementById('terminalCloseAll');
        this.terminalClearBtn = document.getElementById('terminalClear');
        this.terminalResizeHandle = document.querySelector('.terminal-resize-handle');
    }

    bindEvents() {
        // 프로젝트 로드
        this.loadProjectBtn.addEventListener('click', () => this.loadProject());
        this.projectPathInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadProject();
        });

        // 탭 전환
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // 분석 버튼
        this.analyzeFuncBtn.addEventListener('click', () => this.showAnalyzeCommand('func'));
        this.analyzeVarBtn.addEventListener('click', () => this.showAnalyzeCommand('var'));
        this.analyzeAllBtn.addEventListener('click', () => this.showAnalyzeCommand('all'));

        // 분석 결과 닫기
        this.closeAnalysisBtn.addEventListener('click', () => {
            this.analysisResult.innerHTML = '<p class="placeholder"><i class="fas fa-hand-pointer"></i> Select a function or variable to view details...</p>';
        });

        // 모달 닫기
        this.commandModal.querySelector('.close-modal').addEventListener('click', () => {
            this.commandModal.classList.remove('show');
        });

        this.commandModal.querySelector('.copy-commands').addEventListener('click', () => {
            this.copyCommands();
        });

        this.commandModal.addEventListener('click', (e) => {
            if (e.target === this.commandModal) {
                this.commandModal.classList.remove('show');
            }
        });

        // 터미널 이벤트
        this.toggleTerminalBtn.addEventListener('click', () => this.toggleTerminal());
        this.terminalAddBtn.addEventListener('click', () => this.createTerminal());
        this.terminalCloseAllBtn.addEventListener('click', () => this.closeAllTerminals());
        this.terminalClearBtn.addEventListener('click', () => this.clearActiveTerminal());

        // 키보드 단축키
        document.addEventListener('keydown', (e) => {
            // Ctrl + ` : 터미널 토글
            if (e.ctrlKey && e.key === '`') {
                e.preventDefault();
                this.toggleTerminal();
            }
            // Ctrl + Shift + ` : 새 터미널
            if (e.ctrlKey && e.shiftKey && e.key === '`') {
                e.preventDefault();
                if (this.terminalOpen) {
                    this.createTerminal();
                } else {
                    this.toggleTerminal();
                }
            }
        });

        // 터미널 리사이즈 핸들
        this.initTerminalResize();
    }

    async checkDefaultProject() {
        // 기본 프로젝트 경로 시도
        const defaultPath = '/home/jh/PX4-v1.15.4';
        this.projectPathInput.value = defaultPath;
    }

    async loadProject() {
        const path = this.projectPathInput.value.trim();
        if (!path) {
            this.showStatus('경로를 입력하세요', 'error');
            return;
        }

        try {
            const response = await fetch('/api/set_project', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path })
            });

            const data = await response.json();

            if (data.success) {
                this.showStatus('프로젝트 로드 완료', 'success');
                await this.loadFileTree();
            } else {
                this.showStatus(data.error || '로드 실패', 'error');
            }
        } catch (error) {
            this.showStatus('서버 연결 실패', 'error');
            console.error(error);
        }
    }

    showStatus(message, type = '') {
        this.projectStatus.textContent = message;
        this.projectStatus.className = 'status ' + type;
    }

    async loadFileTree(path = '') {
        try {
            const response = await fetch(`/api/get_tree?path=${encodeURIComponent(path)}`);
            const items = await response.json();

            if (path === '') {
                this.fileTree.innerHTML = '';
            }

            let container;
            if (path === '') {
                container = this.fileTree;
            } else {
                // 형제 선택자로 tree-children 찾기
                const treeItem = document.querySelector(`.tree-item[data-path="${path}"]`);
                container = treeItem ? treeItem.nextElementSibling : null;
            }

            if (container) {
                container.innerHTML = this.renderTreeItems(items);
                this.bindTreeEvents(container);
            }
        } catch (error) {
            console.error('Failed to load tree:', error);
        }
    }

    renderTreeItems(items) {
        return items.map(item => {
            if (item.type === 'directory') {
                return `
                    <div class="tree-item collapsed" data-path="${item.path}" data-type="directory" title="${item.path}">
                        <span class="icon"><i class="fas fa-folder file-icon-folder"></i></span>
                        <span class="name">${item.name}</span>
                    </div>
                    <div class="tree-children" style="display:none;"></div>
                `;
            } else {
                const icon = this.getFileIcon(item.ext);
                return `
                    <div class="tree-item" data-path="${item.path}" data-type="file" title="${item.path}">
                        <span class="icon">${icon}</span>
                        <span class="name">${item.name}</span>
                    </div>
                `;
            }
        }).join('');
    }

    getFileIcon(ext) {
        const icons = {
            '.cpp': '<i class="fas fa-file-code file-icon-cpp"></i>',
            '.c': '<i class="fas fa-file-code file-icon-c"></i>',
            '.h': '<i class="fas fa-file-alt file-icon-h"></i>',
            '.hpp': '<i class="fas fa-file-alt file-icon-hpp"></i>',
            '.py': '<i class="fab fa-python file-icon-py"></i>',
            '.json': '<i class="fas fa-file-code file-icon-json"></i>',
            '.md': '<i class="fas fa-file-alt file-icon-md"></i>',
            '.txt': '<i class="fas fa-file file-icon-txt"></i>'
        };
        return icons[ext] || '<i class="fas fa-file"></i>';
    }

    bindTreeEvents(container) {
        container.querySelectorAll('.tree-item').forEach(item => {
            item.addEventListener('click', async (e) => {
                e.stopPropagation();
                const path = item.dataset.path;
                const type = item.dataset.type;

                if (type === 'directory') {
                    const children = item.nextElementSibling;
                    if (item.classList.contains('collapsed')) {
                        item.classList.remove('collapsed');
                        item.querySelector('.icon').innerHTML = '<i class="fas fa-folder-open file-icon-folder-open"></i>';
                        children.style.display = 'block';
                        if (!children.innerHTML.trim()) {
                            await this.loadFileTree(path);
                        }
                    } else {
                        item.classList.add('collapsed');
                        item.querySelector('.icon').innerHTML = '<i class="fas fa-folder file-icon-folder"></i>';
                        children.style.display = 'none';
                    }
                } else {
                    // 파일 선택
                    container.querySelectorAll('.tree-item').forEach(i => i.classList.remove('selected'));
                    item.classList.add('selected');
                    await this.loadFile(path);
                }
            });
        });
    }

    async loadFile(path) {
        try {
            const response = await fetch(`/api/get_file?path=${encodeURIComponent(path)}`);
            const data = await response.json();

            if (data.error) {
                console.error(data.error);
                return;
            }

            this.currentFile = path;
            const fileIcon = this.getFileIcon(data.ext);
            this.currentFileLabel.innerHTML = `${fileIcon} <span style="margin-left: 6px;">${path}</span>`;
            this.fileInfo.innerHTML = `<i class="fas fa-align-left"></i> ${data.content.split('\n').length} lines`;

            // 코드 렌더링
            this.renderCode(data.content, data.ext);

            // 분석 목록 로드
            this.loadAnalysisList(path);

            // 함수/변수 데이터 저장
            this.functionsData = data.functions || [];
            this.variablesData = data.variables || [];

            // 선택 초기화
            this.selectedLines.clear();
            this.updateSelectionInfo();

        } catch (error) {
            console.error('Failed to load file:', error);
        }
    }

    renderCode(content, ext) {
        const lines = content.split('\n');

        // 라인 번호
        this.lineNumbers.innerHTML = lines.map((_, i) =>
            `<span class="line-num" data-line="${i + 1}">${i + 1}</span>`
        ).join('');

        // 코드 내용 - 먼저 하이라이트 적용 후 라인별 분리
        const codeElement = this.codeViewer.querySelector('code');
        const langClass = this.getLanguageClass(ext);
        const lang = langClass.replace('language-', '') || 'plaintext';
        codeElement.className = langClass;

        // hljs.highlight()로 직접 하이라이트 (매번 새로 적용)
        let highlightedHtml;
        try {
            const result = hljs.highlight(content, { language: lang, ignoreIllegals: true });
            highlightedHtml = result.value;
        } catch (e) {
            // 언어 인식 실패 시 자동 감지
            const result = hljs.highlightAuto(content);
            highlightedHtml = result.value;
        }

        // 하이라이트된 결과를 라인별로 분리
        const highlightedLines = this.splitHighlightedLines(highlightedHtml);

        codeElement.innerHTML = highlightedLines.map((line, i) =>
            `<div class="code-line" data-line="${i + 1}">${line || ' '}</div>`
        ).join('');

        // 라인 클릭 이벤트
        this.bindLineEvents();
    }

    splitHighlightedLines(html) {
        // 하이라이트된 HTML을 라인별로 분리
        // span 태그가 여러 줄에 걸쳐있을 수 있으므로 주의 필요
        const lines = [];
        let currentLine = '';
        let openTags = [];

        const parts = html.split('\n');

        for (let i = 0; i < parts.length; i++) {
            let part = parts[i];

            // 이전 라인에서 열린 태그들을 앞에 추가
            if (openTags.length > 0) {
                part = openTags.join('') + part;
            }

            // 현재 라인에서 열린/닫힌 태그 추적
            openTags = this.getOpenTags(part);

            // 열린 태그가 있으면 닫아줌
            if (openTags.length > 0) {
                part = part + openTags.map(() => '</span>').reverse().join('');
            }

            lines.push(part);
        }

        return lines;
    }

    getOpenTags(html) {
        // 닫히지 않은 span 태그들을 반환
        const openTags = [];
        const regex = /<span[^>]*>|<\/span>/g;
        let match;

        while ((match = regex.exec(html)) !== null) {
            if (match[0].startsWith('</')) {
                openTags.pop();
            } else {
                openTags.push(match[0]);
            }
        }

        return openTags;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getLanguageClass(ext) {
        const langMap = {
            '.cpp': 'language-cpp',
            '.c': 'language-c',
            '.h': 'language-cpp',
            '.hpp': 'language-cpp',
            '.py': 'language-python',
            '.json': 'language-json',
            '.md': 'language-markdown'
        };
        return langMap[ext] || '';
    }

    bindLineEvents() {
        // 라인 번호 클릭
        this.lineNumbers.querySelectorAll('.line-num').forEach(lineNum => {
            lineNum.addEventListener('click', (e) => {
                const line = parseInt(e.target.dataset.line);
                this.toggleLineSelection(line, e.ctrlKey || e.metaKey);
            });
        });

        // 코드 라인 클릭
        this.codeViewer.querySelectorAll('.code-line').forEach(codeLine => {
            codeLine.addEventListener('click', (e) => {
                const line = parseInt(e.target.dataset.line);
                if (line) {
                    this.toggleLineSelection(line, e.ctrlKey || e.metaKey);
                }
            });
        });
    }

    toggleLineSelection(line, multiSelect = false) {
        if (!multiSelect) {
            this.selectedLines.clear();
        }

        if (this.selectedLines.has(line)) {
            this.selectedLines.delete(line);
        } else {
            this.selectedLines.add(line);
        }

        this.updateLineHighlight();
        this.updateSelectionInfo();

        // 선택된 라인에 해당하는 함수/변수 찾기
        this.findItemAtLine(line);
    }

    updateLineHighlight() {
        // 모든 선택 해제
        this.lineNumbers.querySelectorAll('.line-num').forEach(el => el.classList.remove('selected'));
        this.codeViewer.querySelectorAll('.code-line').forEach(el => el.classList.remove('selected'));

        // 선택된 라인 하이라이트
        this.selectedLines.forEach(line => {
            const lineNum = this.lineNumbers.querySelector(`[data-line="${line}"]`);
            const codeLine = this.codeViewer.querySelector(`.code-line[data-line="${line}"]`);
            if (lineNum) lineNum.classList.add('selected');
            if (codeLine) codeLine.classList.add('selected');
        });
    }

    updateSelectionInfo() {
        if (this.selectedLines.size === 0) {
            this.selectionInfo.innerHTML = '<i class="fas fa-mouse-pointer"></i> No selection';
        } else {
            const lines = Array.from(this.selectedLines).sort((a, b) => a - b);
            this.selectionInfo.innerHTML = `<i class="fas fa-check-square"></i> Line ${lines.join(', ')}`;
        }
    }

    findItemAtLine(line) {
        // 함수 찾기
        const func = this.functionsData.find(f => f.line === line);
        if (func) {
            this.showAnalysisForItem('function', func);
            return;
        }

        // 변수 찾기
        const variable = this.variablesData.find(v => v.line === line);
        if (variable) {
            this.showAnalysisForItem('variable', variable);
        }
    }

    async loadAnalysisList(path) {
        try {
            const response = await fetch(`/api/get_analysis_list?path=${encodeURIComponent(path)}`);
            const data = await response.json();

            // 함수 목록 렌더링 (라인 순서 정렬, 번호 추가)
            // 정의(definition)와 선언(declaration) 구분 표시
            const sortedFunctions = [...data.functions].sort((a, b) => a.line - b.line);
            this.functionsList.innerHTML = sortedFunctions.length > 0 ?
                sortedFunctions.map((f, idx) => {
                    const isDef = f.is_definition !== false && f.file;
                    const defClass = isDef ? 'func-def' : 'func-decl';
                    const defIcon = isDef ? '' : '<span class="decl-icon" title="Declaration only">D</span>';
                    return `
                        <div class="outline-item ${defClass}" data-file="${f.file || ''}" data-line="${f.line}" data-is-def="${isDef}">
                            <span class="outline-idx">${idx + 1}.</span>
                            <span class="outline-line">${f.line}</span>
                            <span class="outline-name func-name">${f.name}</span>
                            ${defIcon}
                        </div>
                    `;
                }).join('') :
                '<p class="placeholder">No analyzed functions</p>';

            // 변수 목록 렌더링 (라인 순서 정렬, 번호 추가)
            const sortedVariables = [...data.variables].sort((a, b) => a.line - b.line);
            this.variablesList.innerHTML = sortedVariables.length > 0 ?
                sortedVariables.map((v, idx) => {
                    const scopeIcon = v.scope === 'member' ? 'M' : (v.scope === 'local' ? 'L' : 'F');
                    return `
                        <div class="outline-item" data-line="${v.line}" data-scope="${v.scope || ''}">
                            <span class="outline-idx">${idx + 1}.</span>
                            <span class="outline-line">${v.line}</span>
                            <span class="outline-name var-name">${v.name}</span>
                            <span class="scope-icon" title="${v.scope || 'unknown'}">${scopeIcon}</span>
                        </div>
                    `;
                }).join('') :
                '<p class="placeholder">No analyzed variables</p>';

            // 클릭 이벤트 바인딩
            this.bindAnalysisListEvents();

        } catch (error) {
            console.error('Failed to load analysis list:', error);
        }
    }

    bindAnalysisListEvents() {
        // 사이드바의 분석 목록에 이벤트 위임 사용
        const functionsList = document.getElementById('functionsList');
        const variablesList = document.getElementById('variablesList');

        const handleClick = async (e) => {
            const item = e.target.closest('.outline-item');
            if (!item) return;

            // 선택 상태 업데이트
            document.querySelectorAll('#functionsList .outline-item, #variablesList .outline-item')
                .forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');

            // 라인으로 이동
            const line = parseInt(item.dataset.line);
            if (line) {
                this.scrollToLine(line);
                this.selectedLines.clear();
                this.selectedLines.add(line);
                this.updateLineHighlight();
                this.updateSelectionInfo();
            }

            // 분석 파일이 있으면 로드
            const file = item.dataset.file;
            if (file) {
                await this.loadAnalysisFile(file);
            }
        };

        // 기존 이벤트 제거 후 새로 등록
        functionsList.onclick = handleClick.bind(this);
        variablesList.onclick = handleClick.bind(this);
    }

    scrollToLine(line) {
        const codeLine = this.codeViewer.querySelector(`.code-line[data-line="${line}"]`);
        const lineNum = this.lineNumbers.querySelector(`.line-num[data-line="${line}"]`);
        const container = document.querySelector('.code-container');

        if (!codeLine || !container) return;

        // 코드 라인의 위치 계산 (code 요소 내에서의 상대 위치)
        const codeElement = this.codeViewer.querySelector('code');
        const lineTop = codeLine.offsetTop;
        const containerHeight = container.clientHeight;

        // 컨테이너 중앙에 라인이 오도록 스크롤
        const scrollTarget = lineTop - (containerHeight / 2) + 10;
        container.scrollTop = Math.max(0, scrollTarget);

        // 하이라이트 효과
        codeLine.classList.add('highlight-flash');
        if (lineNum) lineNum.classList.add('highlight-flash');

        setTimeout(() => {
            codeLine.classList.remove('highlight-flash');
            if (lineNum) lineNum.classList.remove('highlight-flash');
        }, 1500);
    }

    async loadAnalysisFile(path) {
        try {
            const response = await fetch(`/api/get_analysis?path=${encodeURIComponent(path)}`);
            const data = await response.json();

            if (data.error) {
                console.error(data.error);
                return;
            }

            this.renderAnalysisResult(data);

        } catch (error) {
            console.error('Failed to load analysis:', error);
        }
    }

    renderAnalysisResult(data) {
        if (data.type === 'markdown') {
            this.analysisResult.innerHTML = `<pre>${data.content}</pre>`;
            return;
        }

        // JSON 분석 결과 렌더링
        let html = '';

        // 기본 정보
        html += '<h4 class="section-header collapsible" data-section="basic"><i class="fas fa-chevron-down"></i><i class="fas fa-info-circle" style="color: #3794ff;"></i> Basic Info</h4>';
        html += '<div class="section-group" data-section="basic">';

        if (data.name) {
            html += `<div class="field"><span class="field-label">Name</span><div class="field-value highlight">${data.name}</div></div>`;
        }

        if (data.type) {
            html += `<div class="field"><span class="field-label">Return Type</span><div class="field-value">${data.type}</div></div>`;
        }

        if (data.input) {
            html += `<div class="field"><span class="field-label">Parameters</span><div class="field-value">${data.input}</div></div>`;
        }

        if (data.access_level) {
            html += `<div class="field"><span class="field-label">Access</span><div class="field-value">${data.access_level}</div></div>`;
        }

        if (data.specifiers) {
            html += `<div class="field"><span class="field-label">Specifiers</span><div class="field-value">${data.specifiers}</div></div>`;
        }

        if (data.field_type) {
            html += `<div class="field"><span class="field-label">Scope</span><div class="field-value">${data.field_type}</div></div>`;
        }

        html += '</div>';

        // 요약
        if (data.summary) {
            html += '<h4 class="section-header collapsible" data-section="summary"><i class="fas fa-chevron-down"></i><i class="fas fa-align-left" style="color: #4ec9b0;"></i> Summary</h4>';
            html += '<div class="section-group" data-section="summary">';
            html += `<div class="field"><div class="field-value">${data.summary}</div></div>`;
            html += '</div>';
        }

        // 흐름 설명
        if (data.flow_description && data.flow_description.length > 0) {
            html += '<h4 class="section-header collapsible" data-section="flow"><i class="fas fa-chevron-down"></i><i class="fas fa-stream" style="color: #c586c0;"></i> Execution Flow</h4>';
            html += '<ul class="flow-list section-group" data-section="flow">';
            data.flow_description.forEach(step => {
                html += `<li>${step}</li>`;
            });
            html += '</ul>';
        }

        // 호출자
        if (data.function_callers && data.function_callers.length > 0) {
            html += '<h4 class="section-header collapsible" data-section="callers"><i class="fas fa-chevron-down"></i><i class="fas fa-phone-alt" style="color: #dcdcaa;"></i> Callers</h4>';
            html += '<div class="section-group" data-section="callers">';
            html += `<div class="field"><div class="field-value">${data.function_callers.join(', ')}</div></div>`;
            html += '</div>';
        }

        // 변수 목록 (변수 리스트 JSON인 경우)
        if (data.variables && Array.isArray(data.variables)) {
            html += '<h4 class="section-header collapsible" data-section="vars"><i class="fas fa-chevron-down"></i><i class="fas fa-list" style="color: #9cdcfe;"></i> Variables</h4>';
            html += '<div class="var-list section-group" data-section="vars">';
            data.variables.forEach(v => {
                html += `
                    <div class="analysis-item">
                        <div class="name"><i class="fas fa-tag" style="color: #9cdcfe; margin-right: 6px;"></i>${v.name}</div>
                        <div class="info"><i class="fas fa-map-marker-alt"></i> Line ${v.code_line} | ${v.type}</div>
                        <div class="summary">${v.summary || ''}</div>
                    </div>
                `;
            });
            html += '</div>';
        }

        this.analysisResult.innerHTML = html;

        // 섹션 폴딩 이벤트 바인딩
        this.bindSectionFoldingEvents();
    }

    bindSectionFoldingEvents() {
        const headers = this.analysisResult.querySelectorAll('.section-header.collapsible');
        headers.forEach(header => {
            header.addEventListener('click', () => {
                const section = header.dataset.section;
                const content = this.analysisResult.querySelector(`.section-group[data-section="${section}"]`);
                const chevron = header.querySelector('.fa-chevron-down, .fa-chevron-right');

                if (header.classList.contains('collapsed')) {
                    // 펼치기
                    header.classList.remove('collapsed');
                    if (content) content.style.display = '';
                    if (chevron) {
                        chevron.classList.remove('fa-chevron-right');
                        chevron.classList.add('fa-chevron-down');
                    }
                } else {
                    // 접기
                    header.classList.add('collapsed');
                    if (content) content.style.display = 'none';
                    if (chevron) {
                        chevron.classList.remove('fa-chevron-down');
                        chevron.classList.add('fa-chevron-right');
                    }
                }
            });
        });
    }

    showAnalysisForItem(type, item) {
        const icon = type === 'function'
            ? '<i class="fas fa-cube" style="color: #dcdcaa;"></i>'
            : '<i class="fas fa-tag" style="color: #9cdcfe;"></i>';
        const title = type === 'function' ? 'Function' : 'Variable';

        let html = `<h4>${icon} ${title} Info</h4>`;

        html += `
            <div class="field">
                <span class="field-label">Name</span>
                <div class="field-value highlight">${item.name}</div>
            </div>
            <div class="field">
                <span class="field-label">Line</span>
                <div class="field-value">${item.line}</div>
            </div>
        `;

        if (item.signature) {
            html += `
                <div class="field">
                    <span class="field-label">Signature</span>
                    <div class="field-value">${this.escapeHtml(item.signature)}</div>
                </div>
            `;
        }

        if (item.type) {
            html += `
                <div class="field">
                    <span class="field-label">Type</span>
                    <div class="field-value">${item.type}</div>
                </div>
            `;
        }

        html += `
            <p style="margin-top: 15px; color: var(--text-secondary); font-size: 12px;">
                <i class="fas fa-lightbulb" style="color: #dcdcaa;"></i>
                Click analyze button for detailed analysis.
            </p>
        `;

        this.analysisResult.innerHTML = html;
    }

    switchTab(tabName) {
        this.tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        document.getElementById('functionsList').classList.toggle('active', tabName === 'functions');
        document.getElementById('variablesList').classList.toggle('active', tabName === 'variables');
    }

    showAnalyzeCommand(type) {
        if (!this.currentFile) {
            alert('먼저 파일을 선택하세요.');
            return;
        }

        const commands = [];

        if (type === 'func' || type === 'all') {
            commands.push(`/decfunc ${this.currentFile} -file`);
        }

        if (type === 'var' || type === 'all') {
            commands.push(`/decfunc ${this.currentFile} -var`);
        }

        this.commandList.innerHTML = commands.map(cmd =>
            `<div class="command">${cmd}</div>`
        ).join('');

        this.commandModal.classList.add('show');
    }

    copyCommands() {
        const commands = Array.from(this.commandList.querySelectorAll('.command'))
            .map(el => el.textContent)
            .join('\n');

        navigator.clipboard.writeText(commands).then(() => {
            const btn = this.commandModal.querySelector('.copy-commands');
            btn.textContent = '✓ 복사됨!';
            setTimeout(() => {
                btn.textContent = '📋 복사';
            }, 2000);
        });
    }

    // ==================== 터미널 메서드 (다중 터미널 지원) ====================

    initSocket() {
        this.socket = io();

        this.socket.on('connect', () => {
            console.log('Socket connected');
        });

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected');
        });

        this.socket.on('terminal_output', (data) => {
            const terminalInfo = this.terminals.get(data.terminalId);
            if (terminalInfo && terminalInfo.terminal) {
                terminalInfo.terminal.write(data.output);
            }
        });

        this.socket.on('terminal_started', (data) => {
            console.log('Terminal started:', data.terminalId);
        });

        this.socket.on('terminal_stopped', (data) => {
            console.log('Terminal stopped:', data.terminalId);
        });
    }

    createTerminal() {
        const terminalId = `terminal-${++this.terminalCounter}`;
        const terminalName = `bash ${this.terminalCounter}`;

        // 컨테이너 생성
        const container = document.createElement('div');
        container.className = 'terminal-instance';
        container.id = `container-${terminalId}`;
        this.terminalContainers.appendChild(container);

        // xterm 터미널 생성
        const terminal = new Terminal({
            cursorBlink: true,
            cursorStyle: 'bar',
            fontSize: 13,
            fontFamily: "'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace",
            theme: {
                background: '#1e1e1e',
                foreground: '#d4d4d4',
                cursor: '#d4d4d4',
                cursorAccent: '#1e1e1e',
                selection: 'rgba(255, 255, 255, 0.3)',
                black: '#000000',
                red: '#cd3131',
                green: '#0dbc79',
                yellow: '#e5e510',
                blue: '#2472c8',
                magenta: '#bc3fbc',
                cyan: '#11a8cd',
                white: '#e5e5e5',
                brightBlack: '#666666',
                brightRed: '#f14c4c',
                brightGreen: '#23d18b',
                brightYellow: '#f5f543',
                brightBlue: '#3b8eea',
                brightMagenta: '#d670d6',
                brightCyan: '#29b8db',
                brightWhite: '#e5e5e5'
            },
            scrollback: 1000,
            convertEol: true
        });

        // fit addon
        const fitAddon = new FitAddon.FitAddon();
        terminal.loadAddon(fitAddon);

        // 터미널을 컨테이너에 연결
        terminal.open(container);

        // 터미널 정보 저장
        this.terminals.set(terminalId, {
            terminal,
            fitAddon,
            container,
            name: terminalName
        });

        // 입력 처리
        terminal.onData((data) => {
            this.socket.emit('terminal_input', { terminalId, input: data });
        });

        // 크기 변경 처리
        terminal.onResize(({ cols, rows }) => {
            this.socket.emit('terminal_resize', { terminalId, cols, rows });
        });

        // 탭 UI 생성
        this.createTerminalTab(terminalId, terminalName);

        // 활성화
        this.activateTerminal(terminalId);

        // 터미널 시작
        setTimeout(() => {
            fitAddon.fit();
            const { cols, rows } = terminal;
            this.socket.emit('start_terminal', { terminalId, cols, rows });
            terminal.focus();
        }, 100);

        return terminalId;
    }

    createTerminalTab(terminalId, name) {
        const tab = document.createElement('div');
        tab.className = 'terminal-tab';
        tab.dataset.terminalId = terminalId;
        tab.innerHTML = `
            <span class="tab-icon"><i class="fas fa-terminal"></i></span>
            <span class="tab-name">${name}</span>
            <button class="tab-close" title="Close"><i class="fas fa-times"></i></button>
        `;

        // 탭 클릭 시 활성화
        tab.addEventListener('click', (e) => {
            if (!e.target.closest('.tab-close')) {
                this.activateTerminal(terminalId);
            }
        });

        // 닫기 버튼 클릭
        tab.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTerminalById(terminalId);
        });

        this.terminalTabs.appendChild(tab);
    }

    activateTerminal(terminalId) {
        // 이전 활성 터미널 비활성화
        if (this.activeTerminalId) {
            const prevInfo = this.terminals.get(this.activeTerminalId);
            if (prevInfo) {
                prevInfo.container.classList.remove('active');
            }
            const prevTab = this.terminalTabs.querySelector(`[data-terminal-id="${this.activeTerminalId}"]`);
            if (prevTab) {
                prevTab.classList.remove('active');
            }
        }

        // 새 터미널 활성화
        this.activeTerminalId = terminalId;
        const info = this.terminals.get(terminalId);
        if (info) {
            info.container.classList.add('active');
            const tab = this.terminalTabs.querySelector(`[data-terminal-id="${terminalId}"]`);
            if (tab) {
                tab.classList.add('active');
            }
            // fit 및 포커스
            setTimeout(() => {
                info.fitAddon.fit();
                info.terminal.focus();
            }, 50);
        }
    }

    closeTerminalById(terminalId) {
        const info = this.terminals.get(terminalId);
        if (!info) return;

        // 서버에 터미널 종료 알림
        this.socket.emit('stop_terminal', { terminalId });

        // 터미널 정리
        info.terminal.dispose();
        info.container.remove();

        // 탭 제거
        const tab = this.terminalTabs.querySelector(`[data-terminal-id="${terminalId}"]`);
        if (tab) {
            tab.remove();
        }

        // Map에서 제거
        this.terminals.delete(terminalId);

        // 활성 터미널이 삭제된 경우 다른 터미널 활성화
        if (this.activeTerminalId === terminalId) {
            this.activeTerminalId = null;
            const remaining = Array.from(this.terminals.keys());
            if (remaining.length > 0) {
                this.activateTerminal(remaining[remaining.length - 1]);
            } else {
                // 모든 터미널이 닫힌 경우 패널 숨기기
                this.hideTerminalPanel();
            }
        }
    }

    closeAllTerminals() {
        const terminalIds = Array.from(this.terminals.keys());
        terminalIds.forEach(id => this.closeTerminalById(id));
    }

    clearActiveTerminal() {
        if (this.activeTerminalId) {
            const info = this.terminals.get(this.activeTerminalId);
            if (info && info.terminal) {
                info.terminal.clear();
            }
        }
    }

    toggleTerminal() {
        if (this.terminalOpen) {
            this.hideTerminalPanel();
        } else {
            this.showTerminalPanel();
        }
    }

    showTerminalPanel() {
        this.terminalPanel.style.display = 'flex';
        this.terminalOpen = true;
        this.toggleTerminalBtn.classList.add('active');

        // 터미널이 없으면 새로 생성
        if (this.terminals.size === 0) {
            this.createTerminal();
        } else {
            // 기존 터미널 활성화
            if (this.activeTerminalId) {
                const info = this.terminals.get(this.activeTerminalId);
                if (info) {
                    setTimeout(() => {
                        info.fitAddon.fit();
                        info.terminal.focus();
                    }, 100);
                }
            }
        }
    }

    hideTerminalPanel() {
        this.terminalPanel.style.display = 'none';
        this.terminalOpen = false;
        this.toggleTerminalBtn.classList.remove('active');
    }

    initTerminalResize() {
        let isResizing = false;
        let startY = 0;
        let startHeight = 0;

        this.terminalResizeHandle.addEventListener('mousedown', (e) => {
            isResizing = true;
            startY = e.clientY;
            startHeight = this.terminalPanel.offsetHeight;
            document.body.style.cursor = 'ns-resize';
            document.body.style.userSelect = 'none';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;

            const deltaY = startY - e.clientY;
            const newHeight = Math.min(Math.max(startHeight + deltaY, 100), window.innerHeight - 200);
            this.terminalPanel.style.height = newHeight + 'px';

            // 활성 터미널 크기 조정
            if (this.activeTerminalId) {
                const info = this.terminals.get(this.activeTerminalId);
                if (info && info.fitAddon) {
                    info.fitAddon.fit();
                }
            }
        });

        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        });

        // 창 크기 변경 시 터미널 크기 조정
        window.addEventListener('resize', () => {
            if (this.terminalOpen && this.activeTerminalId) {
                const info = this.terminals.get(this.activeTerminalId);
                if (info && info.fitAddon) {
                    info.fitAddon.fit();
                }
            }
        });
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CodeAnalyzerViewer();
});

// ==================== SDD Generator Functions ====================

// SDD 모달 데이터
let sddSelectedFolder = null;
let sddFilesData = {};

// SDD 모달 열기
document.getElementById('generateSDD')?.addEventListener('click', openSddModal);

function openSddModal() {
    const modal = document.getElementById('sddModal');
    modal.classList.add('show');
    loadSddFolders();
}

function closeSddModal() {
    const modal = document.getElementById('sddModal');
    modal.classList.remove('show');
    sddSelectedFolder = null;
    sddFilesData = {};
}

// description 폴더가 있는 폴더 목록 로드
async function loadSddFolders() {
    const folderList = document.getElementById('sddFolderList');

    try {
        const response = await fetch('/api/sdd/folders');
        const data = await response.json();

        if (data.folders && data.folders.length > 0) {
            folderList.innerHTML = data.folders.map(folder => `
                <div class="sdd-folder-item" data-path="${folder.path}" onclick="selectSddFolder(this)">
                    <i class="fas fa-folder"></i>
                    <span>${folder.name}</span>
                    <span class="file-stats">
                        <span>${folder.file_count} files</span>
                    </span>
                </div>
            `).join('');
        } else {
            folderList.innerHTML = '<p class="placeholder">분석된 description 폴더가 없습니다.</p>';
        }
    } catch (err) {
        folderList.innerHTML = '<p class="placeholder">프로젝트를 먼저 로드하세요.</p>';
    }
}

// 폴더 선택
async function selectSddFolder(element) {
    // 이전 선택 해제
    document.querySelectorAll('.sdd-folder-item').forEach(el => el.classList.remove('selected'));
    element.classList.add('selected');

    sddSelectedFolder = element.dataset.path;

    // 해당 폴더의 파일 목록 로드
    await loadSddFiles(sddSelectedFolder);
}

// 폴더 내 파일 목록 로드
async function loadSddFiles(folderPath) {
    const fileList = document.getElementById('sddFileList');
    fileList.innerHTML = '<p class="placeholder">로딩 중...</p>';

    try {
        const response = await fetch(`/api/sdd/files?path=${encodeURIComponent(folderPath)}`);
        const data = await response.json();

        if (data.files && data.files.length > 0) {
            sddFilesData = {};
            data.files.forEach(file => {
                sddFilesData[file.name] = file;
            });

            fileList.innerHTML = data.files.map(file => `
                <div class="sdd-file-item" data-name="${file.name}">
                    <input type="checkbox" checked onchange="updateSddSummary()">
                    <i class="fas fa-file-code"></i>
                    <span class="file-name">${file.name}</span>
                    <span class="file-stats">
                        <span>F:${file.func_count}</span>
                        <span>V:${file.var_count}</span>
                    </span>
                </div>
            `).join('');

            updateSddSummary();
        } else {
            fileList.innerHTML = '<p class="placeholder">분석된 파일이 없습니다.</p>';
        }
    } catch (err) {
        fileList.innerHTML = '<p class="placeholder">파일 목록을 불러올 수 없습니다.</p>';
    }
}

// 전체 선택/해제
function selectAllSddFiles() {
    document.querySelectorAll('.sdd-file-item input[type="checkbox"]').forEach(cb => cb.checked = true);
    updateSddSummary();
}

function deselectAllSddFiles() {
    document.querySelectorAll('.sdd-file-item input[type="checkbox"]').forEach(cb => cb.checked = false);
    updateSddSummary();
}

// 요약 정보 업데이트
function updateSddSummary() {
    let fileCount = 0;
    let funcCount = 0;
    let varCount = 0;

    document.querySelectorAll('.sdd-file-item').forEach(item => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (checkbox && checkbox.checked) {
            const fileName = item.dataset.name;
            if (sddFilesData[fileName]) {
                fileCount++;
                funcCount += sddFilesData[fileName].func_count || 0;
                varCount += sddFilesData[fileName].var_count || 0;
            }
        }
    });

    document.getElementById('sddFileCount').textContent = fileCount;
    document.getElementById('sddFuncCount').textContent = funcCount;
    document.getElementById('sddVarCount').textContent = varCount;
}

// JSON 데이터 내보내기
async function exportSddData() {
    if (!sddSelectedFolder) {
        alert('폴더를 선택해주세요.');
        return;
    }

    const selectedFiles = [];
    document.querySelectorAll('.sdd-file-item').forEach(item => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (checkbox && checkbox.checked) {
            selectedFiles.push(item.dataset.name);
        }
    });

    if (selectedFiles.length === 0) {
        alert('최소 하나의 파일을 선택해주세요.');
        return;
    }

    const title = document.getElementById('sddTitle').value || 'SDD_문서';

    try {
        const response = await fetch('/api/sdd/export', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                folder_path: sddSelectedFolder,
                selected_files: selectedFiles,
                title: title
            })
        });

        const data = await response.json();

        // JSON 파일 다운로드
        const blob = new Blob([JSON.stringify(data.sdd_data, null, 2)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title}_data.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert('JSON 파일이 다운로드되었습니다.\nWindows에서 gen_sdd_hwp.py 스크립트로 한글 문서를 생성하세요.');

    } catch (err) {
        alert('내보내기 중 오류가 발생했습니다: ' + err.message);
    }
}

// Windows 스크립트 다운로드
function downloadSddScript() {
    window.open('/api/sdd/script', '_blank');
}
