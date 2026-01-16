# MISRA_CPP_00_01_07

**Rationale:**
C++에서 반환 값을 사용하지 않고 함수를 호출하는 것은 가능하지만, 이는 에러일 것이다. 함수의 반환 값은 항상 사용되어야 한다. Overloaded operators는 내장된 operator와 같은 방식으로 행동하기 때문에 제외한다.

**Exception:**
함수의 리턴 값은 (void) 캐스팅의 사용으로 버려질 수 있다.

**예시:**
[175] 반환 타입이 void가 아닌 함수 호출의 결과값이 사용되었는지 검사

```cpp
// bad
#include <stdio.h>
void TP0175(void){
	puts("foo");	/* non-compliant */
}

unsigned int Test()
{
	return 1;
}

void RULE017()
{
	unsigned int ret;
	ret = Test(); /*non-compliant*/
}

// good
#include <stdio.h>
void TP0175(void){
	if( puts("foo") == EOF ){	/* compliant */
		/* Handle error */
	}
}

unsigned int Test()
{
	return 1;
}

void RULE017(int a)
{
	unsigned int ret;
	ret = Test();
	a = ret; /*compliant*/
}

```

---
