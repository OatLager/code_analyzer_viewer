# MISRA_CPP_01_00_02

**Rationale:**
다중 컴파일러는 공통적으로 정의된 인터페이스를 가질 때만 사용한다. 다중 컴파일러는 혼합된 언어, 다른 컴파일러, 같은 컴파일러의 다른 버전이나 같은 컴파일러의 다른 형상을 의미한다. 다중 컴파일러는 C++ 언어의 특성을 이해하고 있어야 한다. 이 규칙은 extern 'C'의 사용을 포함한다.

**Exception:**

**예시:**
[625] 다중 컴파일러 사용 제한

```cpp
// Bad
/*
 * Multiple compilers shall only be used if they have a common,
 * defined interface.
 * "Multiple compilers" includes:
 * - Mixed languages;
 * - Different compliers;
 * - Different versions of the same compliler;
 * - Differnt configurations of the same compliler;
 */

// Good
/*
 * Multiple compilers shall only be used if they have a common,
 * defined interface.
 * "Multiple compilers" includes:
 * - Mixed languages;
 * - Different compliers;
 * - Different versions of the same compliler;
 * - Differnt configurations of the same compliler;
 */

```

---
