# MISRA_CPP_02_13_03

**Rationale:**
정수 타입은 다음과 같은 복잡한 요소에 의존적입니다:
    - 상수의 대소,
    - 상수 타입의 구현 크기(The implemented sizes of the integer types),
    - 접미사의 존재
    - 값이 표현되는 숫자 베이스( 10진수, 8준수, 16진수 등 )

예를 들어, 0x8000은 16비트 환경에서는 unsigned이고, 32비트 환경에서는 signed int입니다. unsigned int와 int를 overload 했을 때 0x8000은 정수 크기의 구현에 의존합니다. unsigned 값이면 'U' 접미사를 붙여야 합니다.

**Exception:**
[558] unsigned type의 상수에 U suffix 사용했는지 검사(8진수, 16진수)

**예시:**
```cpp
// Bad
bool isBad(unsigned int i){
	return i%2 == 0U;
}

void func(){
	int a = 0xFFFFFF;
	unsigned int u16 = 0U;
	isBad(0xFFFFFF);		/* Non-compliant */
	u16 = u16 + 0xFFFFFF; 	/* Non-compliant */
	int i = 30;
	unsigned int j;
	j = 0;
}

// Good
bool isBad(unsigned int i){
	return i%2 == 0U;
}

void func(){
	int a = 0xFFFFFF;
	unsigned int u16 = 0U;
	isBad(0xFFFFFFU);		/* Compliant */
	u16 = u16 + 0xFFFFFFU; 	/* Compliant */
	int i = 30;
	unsigned int j;
	j = 0;					/* Compliant by exception */
}

```

---
