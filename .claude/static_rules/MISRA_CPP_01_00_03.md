# MISRA_CPP_01_00_03

**Rationale:**
ISO를 준수하는 컴파일러는 부호가 서로 다른 signed integer의 나눗셈에서 둘 중 하나의 동작을 할 수 있다. 첫 번째로, 음수 나머지(-5/3 = -1 나머지 -2)로 계산할 수도 있고 양수 나머지(-5/3 = -2 나머지 1)로 계산할 수도 있다. 컴파일러에 의해 실행된 결과를 결정하고 문서화하는 것이 개발자를 위해 중요하다. 이 규칙은 나눗셈의 정의와 마찬가지로 나머지 계산의 정의도 포함하고 있다.

**Exception:**

**예시:**
[626] 컴파일러에서 정수 나눗셈의 문서화 필요

```cpp
// Bad
/*
 * The implementation of integer division in the chosen compiler shall be
 * determined and documented.
 */

// Good
/*
 * The implementation of integer division in the chosen compiler shall be
 * determined and documented.
 */

```

---
