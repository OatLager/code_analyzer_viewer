# MISRA_CPP_00_04_01

**Rationale:**
가능한 모든 케이스를 고려하면서 scaled-integer 또는 fixed-point 연산을 위한 연산 패키지를 디자인하고 구현하는 것은 굉장히 어려운 일이다. 둘 중 하나를 사용한다면, 이 규칙은 모든 이슈가 구현에 의해 커버된다는 것을 증명하는 문서를 만들기를 요구한다.

**Exception:**

**예시:**
[621] Scaled-integer나 고정 소수점(fixed point) 연산 문서화

```cpp
// Bad
/*
 * Use of scaled-integer or fixed-point arithmetic shall be documented
 */

// Good
/*
 * Use of scaled-integer or fixed-point arithmetic shall be documented
 */

```

---
