# MISRA_CPP_00_04_03

**Rationale:**
Floating-point 연산은 다양한 표준 연산들이 있다. 표준 연산은 [1] 표준에 기술된 방법에 따라 개발되고 테스트 되어야 하며 이것들을 제대로 지키지 않으면 다양한 문제들이 나타날 수 있다.

**Exception:**

**예시:**
[623] 부동 소수점(floating point) 연산 표준 준수

```cpp
// Bad
/*
 * Floating-point implementations shall comply with a defined floating-point standard
 */

// Good
/*
 * Floating-point implementations shall comply with a defined floating-point standard
 */

```

---
