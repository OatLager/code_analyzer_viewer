# MISRA_CPP_00_01_04

**Rationale:**
volatile 아닌 POD를 선언하면 변수는 두 번 이상 사용되어야 합니다. 여기서 POD 변수는 숫자 타입, enum, 포인터, c 스타일의 구조체를 뜻하며 변수의 사용은 할당이나 참조를 뜻합니다. pod 변수를 선언한 뒤 한 번만 사용하는 것은 프로그램의 실행에 영향이 없으므로 필요가 없고 오히려 개발자의 실수를 유발하기 때문에 제거하는 것이 좋습니다.

**Exception:**

**예시:**
[633] 한번만 사용하는 volatile아닌 POD 변수 검사

```cpp
// Bad
const int16_t x = 19;
const int16_t y = 21; 		/* Non-compliant */
void usedonlyonce ( void )
{
	int16_t once_1 = 42;	/* Non-compliant */
	int16_t once_2;
	once_2 = x ; 			/* Non-compliant */
}

// Good
const int16_t x = 19; 	/* Compliant */
void usedonlyonce ( void )
{
	int16_t once_;
	once_2 = x;
	once_2++; 			/* Compliant */
}

```

---
