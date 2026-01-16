# MISRA_CPP_06_04_05

**Rationale:**
개발자가 switch-clause의 끝에 break를 넣지 않으면 다음 switch-clause를 진행합니다(fall through). 가끔 이것이 오류인 경우도 있습니다. 이런 행동이 오류인 경우에는 모든 switch-clause는 break이어야 하고 switch-clause가 복합문이면 마지막 문장은 break이어야 합니다. 여러 절이 같은 문장으로 구성될 때는 빈 switch-clause를 사용하는 경우는 예외입니다.

**Exception:**

**예시:**
[634] 문장이 있는 모든 switch 절은 throw나 break문으로 끝나는지 검사(주석 처리 유무: OFF).

```cpp
// bad
#include "../basic_types.h"

int16_t func(int16_t x)
{
	switch(x)
	{
	case 1:
	case 2:
		x++;
		break;
	case 3:		/* Non-compliant */
		x--;
	default:	/* Non-compliant */
	}
}

// good
#include "../basic_types.h"

int16_t func(int16_t x)
{
	switch(x)
	{
	case 1:
	case 2:
		x++;
		break;
	case 3:
		x--;
		break;
	default: /* Compliant */
		break;
	}
}

```

---
