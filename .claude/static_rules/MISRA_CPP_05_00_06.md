# MISRA_CPP_05_00_06

**Rationale:**
타입의 크기가 줄어들게 되면, 값의 정확도가 손실되므로 개발자가 원하는 값을 얻을 수 없게 됩니다.

**Exception:**


**예시:**
[40] integer의 underlying type을 더 작은 integer type으로 묵시적인 변환 금지

```cpp
// Bad
short s16a;
int s32a = 3;

s16a = s32a;   /* Non-compliant */

// Good
short s16a;
int s32a = 3;

s16a = (short)s32a;   /* Compliant */

```

---
