# MISRA_CPP_02_10_02

**Rationale:**
내부에 선언한 식별자의 이름이 외부 scope의 식별자의 이름과 같으면 외부 식별자를 가려서 개발자에게 혼란을 줄 수 있다.

내부, 외부 scope의 정의는 다음과 같다:

    - file scope를 가진 식별자가 가장 외부의 scope이다.
    - block scope를 가진 식별자는 더 내부의 scope이다.
    - 연속, 중첩된 block은 더 내부의 scope이다.

**Exception:**

**예시:**
[8] scope 상에서 동일한 identifier 가리는지 검사

```cpp
// Bad
int variable;
void func (void) {
     int variable;           /* hide global variable 'variable' */ /* Not compliant */
     variable = 10;
}

// Good
int variable;
void func (void) {
    int local_variable;                /* Compliant */
    local_variable =10;
}

```

---
