# MISRA_CPP_00_01_08

**Rationale:**
값을 반환하지 않고 external side effect가 없는 함수는 단지 시간을 낭비하고, 개발자가 기대하는 어떤 결과물 생성에도 관여하지 않을 것입니다.

external side effect의 예:

     - 파일, 스트림 등의 읽기 또는 쓰기
     - 지역 변수가 아닌 값의 변경
     - 레퍼런스 타입 인자(argument) 값의 변경
     - Volatile 객체의 사용
     - 예외 발생

**Exception:**

**예시:**
[429] void 함수의 external side effect 검사

```cpp
// Bad
#include <iostream>

typedef short int16_t;

void pointless(void)	/* Non-compliant */
{
	int16_t local;
	local = 0;
}

// Good
#include <iostream>

typedef short int16_t;

void setValue(int16_t *a, int16_t b)	/* Compliant */
{
	*a = b;
}

```

---
