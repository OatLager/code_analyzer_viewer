# MISRA_CPP_05_00_05

**Rationale:**
부동 소수점 타입을 정수형 타입으로 변환하면 값이 부정확해지며, 만약 변환 후의 값을 정수형 타입으로 표현할 수 없는 경우, 정의되지 않은 행동(undefined behavior)을 발생시킵니다.
정수형으로의 변환이 꼭 필요한 경우라면 캐스팅 연산자를 사용하여 명시적으로 변환해서 사용할 수 있습니다.

**Exception:**

**예시:**
[39] integer type 과 floating type간 묵시적인 변환 금지 (all)
```cpp
// bad
int s32a;
float f32a = 1.0F;

s32a = f32a;   /* Non-compliant */

// good
int s32a;
float f32a = 1.0F;

s32a = (int)f32a;   /* Compliant */
```

---
