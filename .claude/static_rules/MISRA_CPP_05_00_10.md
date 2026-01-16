# MISRA_CPP_05_00_10

**Rationale:**
~와 <<가 작은 정수 타입에 사용된 경우 이 연산은 정수 승격(integer promotion) 변환에 의해 signed int 환경에서 사용되고 그 결괏값은 예상치 못한 높은 차수의 bits들을 포함할 수 있습니다. 따라서 개발자가 의도하지 않은 값이 될 수 있습니다.

**Exception:**
unsigned char 또는 unsigned short 타입을 피연산자로 가지는 ~ 연산 또는 << 연산에 의해 얻는 결괏값을 같은 underlying type으로 바로 할당하는 경우(함수의 인자 또는 리턴 값을 포함)는 그 변환이 묵시적이더라도 허용합니다.

**예시:**
[49] underlying type unsigned char, unsigned short에 대해 bitwise operator(~, <<)의 결과 사용시 해당 underlying type으로의 명시적 변환 검사
```cpp
// Bad (위반)
unsigned char u8a = 10;
unsigned char u8b;

u8b = ~u8a >> 4U;		/* Non-compliant */
u8b = (u8a << 2U) >> 4U;    	/* Non-compliant */

// Good (수정)
unsigned char u8a = 10;
unsigned char u8b;

u8b = (unsigned char) ~u8a >> 4U; 		/* Compliant */
u8b = (unsigned char) (u8a << 2U) >> 4U;    	/* Compliant */

```

---
