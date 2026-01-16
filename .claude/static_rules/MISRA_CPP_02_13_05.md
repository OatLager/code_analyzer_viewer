# MISRA_CPP_02_13_05

**Rationale:**
wide string과 narrow string literal 연결은 정의되지 않은 행위(undefined behaviour)를 유발한다.

**Exception:**

**예시:**
[213] 기본 문자열과 wide 문자열 결합 금지

```cpp
// Bad
/*
This noncompliant code example concatenates wide and narrow string literals. Although the behavior is undefined in this case, the programmer probably intended to create a wide string literal.
 */

/* Not compliant */
wchar_t *msg = L"This message is very long, so I want to divide it "
                "into two parts.";

// Good
/*
(Wide String Literals)
If the concatenated string needs to be a wide string literal, each element in the concatenation must be a wide string literal, as in this compliant solution.
 */

/* Compliant */
wchar_t *msg = L"This message is very long, so I want to divide it "
               L"into two parts.";


/*
(Narrow String Literals)
If wide string literals are unnecessary, it is better to use narrow string literals, as in this compliant solution.
 */
/* Compliant */
char *msg = "This message is very long, so I want to divide it "
            "into two parts.";

```

---
