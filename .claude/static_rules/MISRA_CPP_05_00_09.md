# MISRA_CPP_05_00_09

**Rationale:**
부호 있는 타입으로부터 부호 없는 타입으로의 변환은 대부분 프로그래머의 실수 이거나 개발자의 예상과 다를 수 있으므로 사용을 자제해야 합니다.

**Exception:**

**예시:**
[46] complex expression의 integer type의 부호 명시적 변환 금지

```cpp
// bad
signed short s16a = 2;
signed short s16b = 3;
unsigned short u16a;

u16a = (unsigned short)(s16a + s16b);   /* Not compliant */

// good
signed short s16a = 2;
signed short s16b = 3;
signed short s16c;

s16c = s16a + s16b;   /* Compliant */
```

---
