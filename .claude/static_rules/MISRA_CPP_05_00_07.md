# MISRA_CPP_05_00_07

**Rationale:**
대부분의 경우, cvalue 표현식에 적용된 명시적 변환은 cvalue 자체의 계산에는 영향을 미치지 않습니다. 따라서 이러한 명시적 변환은 불필요합니다.

**Exception:**

**예시:**
[47] complex expression의 integer type 과 floating type 간 명시적 타입 변환 금지 (integer->float)

```cpp
// bad
short s16a = 2;
short s16b = 3;
float f32a;

f32a = (float)(s16a + s16b);   /* Non-compliant */

// good
short s16a = 2;
short s16b = 3;
float f32a;

f32a = (float)s16a + (float)s16b;   /* Compliant */
```
```cpp
// bad
int s32;
float sf32;

sf32 = static_cast< float > ( s32 / s32 ); /* Not Compliant */

// good
int s32;
float sf32;

sf32 = static_cast< float > ( s32) / s32; /* Compliant */
```
---
