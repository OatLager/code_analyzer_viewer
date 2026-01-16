# MISRA_CPP_00_03_01

**Rationale:**
런타임 검사는 개발자들이 특별히 신경 써야 하는 부분이다. 특히, C++은 런타임 검사 지원이 취약하기 때문이다. C++ 구현은 안전한 소프트웨어를 위해 필요한 동적인 검사 진행이 요구되지 않는다. 그러므로 C++ 개발자는 런타임 에러가 발생할 수 있는 위치에 동적 검사 코드를 넣는 것을 고민하는 것이 필요하다.

다음은 동적인 검사를 제공해야 할 필요가 있는 영역에 대한 몇 가지 지침을 제공한다.

  - 산술연산 에러
이는 overflow, underflow, 0으로 나누기 또는 shifting을 통한 비트의 손실과 같은 수식의 평가를 포함한다.

  - 포인터 연산
주소가 동적으로 계산될 때, 계산된 주소가 올바른지 보장해야 한다. 특히, 구조체나 배열 내부를 가리키는 포인터인 경우, 포인터가 증가, 감소 또는 변형될 때 포인터는 여전히 그 구조체나 배열을 가리켜야 한다.

  - 배열 경계 에러
배열의 인덱스 접근 시 그 범위 안에서 접근하는지 확인해야 한다.

  - 함수 인자
함수 인자는 검증되어야 한다.

  - 포인터 역참조
포인터를 반환하는 함수와 포인터가 역참조 되는 곳에서는 이 포인터가 NULL이 아닌지 확인해야 한다.

**Exception:**

**예시:**
[620] 런타임 오류 최소화

```cpp
// Bad
/*
 * Minimization of run-time failures shall be ensured by
 * the use of at least one of:
 * (a) static analysis tools/techniques:
 * (b) dynamic analysis tools/techniques;
 * (c) explicit coding of checks to handle run-time faults.
 */

// Good
/*
 * Minimization of run-time failures shall be ensured by
 * the use of at least one of:
 * (a) static analysis tools/techniques:
 * (b) dynamic analysis tools/techniques;
 * (c) explicit coding of checks to handle run-time faults.
 */

```

---
