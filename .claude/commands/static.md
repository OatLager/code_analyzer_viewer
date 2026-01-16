---
description: 정적시험 defect를 수정하고 이력을 기록합니다
scope: project
---

정적시험으로 검출된 defect를 수정합니다.
ㅅ
## 사용법
```bash
# 단일 라인
/static <규칙> <라인번호> [파일명] [옵션]

# 여러 라인 (같은 규칙, 같은 파일)
/static <규칙> <라인1> <라인2> <라인3> ... [파일명] [옵션]
```

## 인자
- **규칙**: 적용할 정적시험 규칙 (예: MISRA_CPP_05_00_10)
- **라인번호**: 수정할 코드의 라인 번호 (1개 이상)
- **파일명**: (선택) 수정할 파일 경로. 생략 시 현재 열려있는 파일 사용

## 옵션
- **-y**: 자동 수정 모드. 설명 없이 바로 수정 (기본: 설명 후 사용자 허가)
- **--note "<메모>"**: 수정 시 참고할 메모/지침. 예: `--note "UINT32_C(0) 사용"`
- **--fix "<수정방식>"**: 수정 방식 지정. 예: `--fix "!= 0을 != UINT32_C(0)로 변경"`

## 예시
```bash
# 현재 파일의 150번 라인 - 수정 내용 설명 후 허가 대기
/static MISRA_CPP_05_00_10 150

# 현재 파일의 150번 라인 - 바로 수정
/static MISRA_CPP_05_00_10 150 -y

# 수정 방식을 지정하여 바로 수정
/static MISRA_CPP_05_00_04 182 191 199 -y --note "UINT32_C(0), UINT8_C(0) 사용"

# 상세한 수정 방식 지정
/static MISRA_CPP_05_00_04 514 521 -y --fix "uint8_t는 UINT8_C(0), uint16_t는 static_cast<uint16_t>(0) 사용"

# 현재 파일의 81, 82, 90번 라인을 같은 규칙으로 수정 (설명 후 허가)
/static MISRA_CPP_05_00_10 81 82 90

# 특정 파일의 230번 라인 바로 수정
/static MISRA_CPP_05_00_10 230 src/modules/commander/failsafe.cpp -y

# 특정 파일의 여러 라인 메모와 함께 수정
/static MISRA_CPP_05_00_10 100 150 200 src/modules/commander/Commander.cpp --note "중간 변수 사용"
```

## 처리 과정

### `-y` 옵션이 있는 경우 (자동 수정 모드)
1. `.claude/static_rules/<규칙명>.md`에서 해당 규칙의 Rationale 및 Exception, 예시 참조
2. `--note` 또는 `--fix` 옵션이 있으면 해당 내용을 우선 참고
3. 대상 파일 읽기
4. **여러 라인이면** TodoWrite로 작업 목록 생성
5. **모든 라인을 순차적으로 자동 수정 (확인 요청 없음)**
6. `.claude/static/<모듈명>_fixes.md`에 수정 전/후 코드 기록
   - 예: `FailureDetector.cpp` → `.claude/static/FailureDetector_fixes.md`
   - 예: `failsafe.cpp`, `failsafe.h` → `.claude/static/failsafe_fixes.md`
   - 모듈명은 파일명에서 확장자를 제외한 부분 (예: Commander, failsafe, FailureDetector)
7. **여러 라인이면** TodoWrite에서 완료 체크

### `-y` 옵션이 없는 경우 (기본 모드 - 설명 후 자동 진행)
1. `.claude/static_rules/<규칙명>.md`에서 해당 규칙의 Rationale 및 Exception, 예시 참조
2. `--note` 또는 `--fix` 옵션이 있으면 해당 내용을 우선 참고
3. 대상 파일 읽기 및 위반 코드 분석
4. **첫 번째 라인만 사용자에게 설명:**
   - 해당 규칙의 Rationale (왜 위반인지)
   - 현재 코드의 문제점
   - 수정 방법 및 수정 후 코드
5. **여러 라인이면** TodoWrite로 작업 목록 생성
6. **첫 번째 라인 수정 즉시 시작 (확인 요청 없음)**
7. **나머지 라인들도 자동으로 순차 수정 (확인 요청 없음)**
8. `.claude/static/<모듈명>_fixes.md`에 수정 전/후 코드 기록
   - 예: `FailureDetector.cpp` → `.claude/static/FailureDetector_fixes.md`
   - 예: `failsafe.cpp`, `failsafe.h` → `.claude/static/failsafe_fixes.md`
   - 모듈명은 파일명에서 확장자를 제외한 부분 (예: Commander, failsafe, FailureDetector)
9. **여러 라인이면** TodoWrite에서 완료 체크

**중요:** 단일 `/static` 명령으로 지정된 모든 라인은 처음 수정을 시작하면 중간에 추가 확인 없이 모두 자동 수정됩니다.

## Bash 명령 자동 실행
- **중요:** `/static` 명령 실행 중 필요한 모든 bash 명령은 **확인 요청 없이 자동 실행**됩니다.
- 파일 백업, 확인, 기록 작성 등의 bash 명령은 즉시 실행하고 결과만 사용합니다.
- 사용자에게 bash 명령 실행 승인을 요청하지 않습니다.

## 작업 수행
사용자가 제공한 인자를 바탕으로:

1. **인자 파싱:**
   - `-y` 옵션 여부 확인
   - `--note` 옵션 내용 추출 (있는 경우)
   - `--fix` 옵션 내용 추출 (있는 경우)
   - 규칙명, 라인번호들, 파일명 추출

2. **파일 확인:**
   - 파일명이 제공되지 않았다면, 현재 VSCode에서 열려있는 파일 확인

3. **규칙 및 코드 분석:**
   - `.claude/static_rules/<규칙명>.md`를 읽어서 해당 규칙의 내용 확인
   - `--note` 또는 `--fix` 옵션이 있으면 해당 내용을 우선 참고
   - 대상 파일을 읽고 수정할 라인 주변 코드 파악
   - 타입 정보 확인 (필요한 경우)

4. **모드 분기:**

   **A. `-y` 옵션이 있는 경우 (완전 자동 모드):**
   - 라인이 2개 이상이면 TodoWrite로 작업 목록 생성
   - **모든 라인을 확인 없이 즉시 수정**
   - 각 수정마다 TodoWrite 상태 업데이트
   - `.claude/static/<모듈명>_fixes.md`에 한 번에 기록

   **B. `-y` 옵션이 없는 경우 (설명 후 자동 진행):**
   - **첫 번째 라인만 상세히 설명:**
     - 규칙 Rationale
     - 현재 코드 문제점
     - 수정 방법 및 수정 후 코드
     - `--note`/`--fix` 옵션 내용 (있는 경우)
   - 라인이 2개 이상이면 TodoWrite로 작업 목록 생성
   - **설명 후 즉시 첫 번째 라인 수정 시작**
   - **나머지 라인들도 확인 없이 자동 수정**
   - 각 수정마다 TodoWrite 상태 업데이트
   - `.claude/static/<모듈명>_fixes.md`에 한 번에 기록

**핵심 동작:**
- ❌ **하지 말 것:** 각 라인마다 "수정할까요?" 질문
- ✅ **해야 할 것:** 한 번 시작하면 지정된 모든 라인을 자동으로 수정
- ✅ TodoWrite로 진행 상황 추적
- ✅ 타입 정보 기반 정확한 수정 (예: uint32_t → UINT32_C(0), uint8_t → UINT8_C(0))
