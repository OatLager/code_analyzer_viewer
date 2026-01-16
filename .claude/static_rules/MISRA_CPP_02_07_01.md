# MISRA_CPP_02_07_01

**Rationale:**
일부 확장을 제외하고 C++에서는 C 스타일 주석 안에서 내부 주석을 지원하지 않습니다. '/*'로 시작한 주석은 첫 번째 '*/'문자를 만날 때까지 유효합니다.

**Exception:**

**예시:**
[4] 중첩된 C 스타일 주석 사용 금지

```cpp
// Bad
/* Misra Rules */                           /* Non-compliant */

// Good
/* Misra Rules */                               /* Compliant */

```

---
