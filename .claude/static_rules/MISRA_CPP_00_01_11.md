# MISRA_CPP_00_01_11

**Rationale:**
사용하지 않는 파라미터는 디자인 변경으로 인한 것이며, 이로 인해 실제 사용하는 함수 인자가 파라미터에 일치하지 않을 수 있다.

**Exception:**
콜백 함수로 사용된 함수의 정의 내 이름 없는 파라미터의 경우 이 규칙을 위반하지 않는다.

**예시:**
[296] 함수의 파라미터는 함수와 연관된 것만 선언되었는지 검사 (virtual 함수 허용: FALSE, 람다 매개변수 허용 : FALSE, [[mabe_unused]] 제외 : FALSE)

```cpp
// Bad
/* Every parameter of a function should be used in the function. */
void fcn1(int* param)
{
}

void fcn2(int param)
{
}

/* Not compliant */
void fcn_tp0296_bad_1(int* param1,
					int param2,
					int param3)
{
	int	var;
	int	flag = var;

	var = *(param1+flag);
}

/* Not compliant */
void fcn_tp0296_bad_2(int* param1,
					int param2,
					int param3)
{
	int	var;
	int	flag = var;

	fcn1(param1+param2);
	fcn2(param2);
}

// Good
/* Every parameter of a function should be used in the function. */
typedef int(*callbackFn)(int a, int b);

void fcn1(int* param)
{
}

void fcn2(int param)
{
}

/* Compliant */
void fcn_tp0296_good_1(int* param1,
					int param2,
					int param3)
{
	int	var;
	int	flag = var;

	var = *(param1+flag);
	var = param2+flag;
	var = param3+flag;
}

/* Compliant */
void fcn_tp0296_good_2(int* param1,
					int param2,
					int param3)
{
	int	var;
	int	flag = var;

	fcn1(param1+param2);
	fcn2(param2);
	fcn2(param3);
}

/* Compliant by exception ;*/
int callback_1(int , int b)
{
        return b;
}

void exception_case (int n , int a , int b)
{
        callbackFn pFn;
        switch ( n )
        {
                case 0 : pFn = &callback_1;
                break;
        }

        (*pFn)(a, b);
}

```

---
