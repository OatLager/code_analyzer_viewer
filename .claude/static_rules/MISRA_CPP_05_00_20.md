# MISRA_CPP_05_00_20

**Rationale:**
비트 연산은 보통의 경우 같은 비트 수를 같은 피연산자 간에 이루어집니다. 이것을 보장하기 위해 상수가 아닌 피연산자가 비트 연산에 사용될 때에는 반드시 근본 타입이 동일하게 유지해야 합니다.

**Exception:**

**예시:**
[604] 이항 비트 연산의 상수가 아닌 피연산자들은 모두 같은 근본타입(underlying type)을 갖는지 검사

```cpp
// bad
uint8_t mask = ~(0x10);
uint16_t value;
value ^= mask;	/* Non-compliant */

// good
uint8_t mask = ~(0x10);
uint8_t value;
value ^= mask;	/* Compliant */
```

---
