# MISRA_CPP_05_00_03

**Rationale:**
cvalue는 정의에 의해, 기본 변환이 더 이상 일어나지 않는 값을 의미합니다(MISRA C에서는 complex expression이라 정의했다). 근본 타입은 이 cvalue의 것을 따르게 됩니다. MISRA에서의 모든 연산은 근본 타입이 바뀌지 않는 상태에서 완료되어야 합니다. 서로 다른 타입 간의 묵시적 변환은 프로그램의 잠재적인 오류가 될 수 있으며, 일반적인 개발자들은 이것을 발견하기가 어렵습니다.

**Exception:**

**예시:**
[41] Complex expression의 underlying type 묵시적 변환 금지 (검사대상 : all , all)

```cpp
// bad
short s16a;
int s32a = 3;
int s32b = 5;

s16a = s32a + s32b;   /* Non-compliant */

// good
short s16a;
int s32a = 3;
int s32b = 5;

s16a = (short) (s32a + s32b);   /* Compliant */
```

---
