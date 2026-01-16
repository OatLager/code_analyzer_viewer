# MISRA_CPP_05_00_04

**Rationale:**
부호 있는 타입으로부터 부호 없는 타입으로의 변환은 대부분 프로그래머의 실수입니다. 경우에 따라서 이러한 변환은 정상적으로 작동하는 것처럼 보이겠지만 실제로는 컴파일러에 의해 정의된 동작(implementation-defined behavior) 이 발생되는 것임을 알아야 합니다. 이것은 개발자의 예상과 다를 수 있으므로 매우 위험합니다.

**Exception:**

**예시:**
[38] integer underlying type(MISRA-C:2004 참고)의 묵시적인 부호 변환 금지

```cpp
// bad
signed int s32a = 1;
unsigned int u32a = 1;	/* Exception */

s32a = u32a;			/* Non-compliant */
u32a = 3;				/* Exception */

switch(s32a){
case 1:					/* Exception */
	break;
case 2U:				/* Exception */
	break;
}

// good
signed int s32a = 1;
unsigned int u32a = 1U;

s32a = (signed int)u32a;   	/* Compliant */
u32a = 3U;     				/* Compliant */

```

---
