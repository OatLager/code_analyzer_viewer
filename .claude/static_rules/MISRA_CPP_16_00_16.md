# MISRA_CPP_16_00_06

**Rationale:**
괄호가 사용되지 않으면, 프로세서가 매크로를 코드로 대체했을 때, 연산자 우선순위 때문에 개발자가 예상한 대로 동작하지 않을 수 있습니다. 따라서 함수 매크로의 정의 내에서 인자는 괄호로 둘러싸여야 합니다.(단, # 또는 ##의 피연산자는 예외)

**Exception:**


**예시:**
[122] 함수 매크로의 파라미터가 괄호로 감싸졌는지 검사(#나 ##로 연결되는 경우 제외)

```cpp
// Bad
#define bad_1910a(x,y) ((x) + y)  /* Non-compliant */

// Good
#define good_1910b(x,y) ((x) + (y))  /* Compliant */

#define MY_MACRO( field, func)	void func ## field()

/* ... */

MY_MACRO( Process, myFunc )
/* upper line will be expanded like this :
	void myFuncProcess()
*/
{
	/* ... */
}

```

---
