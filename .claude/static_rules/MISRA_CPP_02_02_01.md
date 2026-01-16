# MISRA_CPP_02_02_01

**Rationale:**
소스 코드는 character set으로 이루어진다. character set 을 문서화하면 개발자의 주의를 환기하여, 호환되지 않는 character set을 사용하여 발생하는 문제를 예방할 수 있다.

**Exception:**

**예시:**
[533] character set과 encoding을 문서화 검사

```cpp
// Bad
/**
 * ex) ISO 10646-1 defines an international standard for mapping character sets to numeric values.
 */

// Good
/**
 * ex) ISO 10646-1 defines an international standard for mapping character sets to numeric values.
 */

```

---
