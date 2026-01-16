# MISRA_CPP_02_10_05

**Rationale:**
scope에 관계없이 static 식별자의 이름을 같은 프로젝트 안에서 사용하면 안 된다. 대상은 external linkage의 객체나 함수와 static인 객체나 함수를 포함한다. 컴파일에는 문제가 없지만 개발자에게 혼란을 줄 수 있다.

**Exception:**

**예시:**
[11] static 변수 이름이 unique identifier인지 검사

```cpp
// Bad
static int s_var = 1;

enum tag{
    s_var,	/* Not compliant */
    enum_1,
    enum_2
};

// Good
static int s_var = 1;

enum tag{
    other_s_var,	/* Compliant */
    enum_1,
    enum_2
};

```

---
