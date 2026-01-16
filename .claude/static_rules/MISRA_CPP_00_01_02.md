# MISRA_CPP_00_01_02

**Rationale:**
프로그림의 실행 경로에서 어떤 입력 데이터에 의해서도 실행할 수 없는 경로가 있을 수 있습니다. 실행 불가능한 경로는 다음에 의해서 발생됩니다.

    - if, else 문의 구조
    - 부적절하게 쓰인 루프 구조

이러한 구조를 제거하기 위해 코드를 다시 작성할 수 있습니다. 하지만 이러한 과정은 다른 오류를 유발할 수 있습니다.
방어적인(protective) 코딩 기술은 실행 불가능한 코드를 만들어낼 가능성이 있습니다. 이러한 코드는 유닛 테스팅 환경에서 실행 가능합니다.

**Exception:**


**예시:**
[74] 비교 조건식의 연산 결과가 항상 같게 나오는 수식 사용 금지(변수와 변수타입의 최대/최소값을 넘는 상수 비교, 변수와 경계 값 상수 비교의 결과가 항상 참이거나 거짓인 비교)

```cpp
// Bad
	uint16_t  bad_1307_var1;
	int8_t    bad_1307_var2;

	/* Always false */
	if ( bad_1307_var1 < 0U )      		/* Non-compliant */
		...

	/* Always true */
	if ( bad_1307_var1 <= 0xffffU )   	/* Non-compliant */
		...

	/* Always true */
	if ( bad_1307_var2 < 130 )   		/* Non-compliant */
		...

// Good
	uint16_t  good_1307_var1;
	int8_t    good_1307_var2;

	if ( good_1307_var1 > 0U )        	/* Compliant */
		...

	if ( good_1307_var1 < 0xffffU )   	/* Compliant */
		...

	if ( good_1307_var2 < 120 )       	/* Compliant */
		...

```
[145] 비교 조건식의 연산 결과가 항상 같게 나오는 관계연산자(논리곱/논리합) 조합 사용 금지

```cpp
// Bad
	uint16_t  bad_1307_var1;
	int8_t    bad_1307_var2;

	/* Always false */
	if ( ( bad_1307_var2 < 10 ) &&
           ( bad_1307_var2 > 20 ) )    /* Non-compliant */
		...

	/* Always true */
	if ( ( bad_1307_var2 < 10 ) ||
              ( bad_1307_var2 > 5 ) )  /* Non-compliant */
		...

// Good
	uint16_t  good_1307_var1;
	int8_t    good_1307_var2;


	if ( ( good_1307_var2 > 10 ) &&
           ( good_1307_var2 < 20 ) )    	/* Compliant */
		...

	if ( ( good_1307_var2 > 10 ) ||
              ( good_1307_var2 < 5 ) )   	/* Compliant */
		...

```
[155] 비교 조건식의 연산 결과가 항상 같게 나오는 상수 사용 금지

```cpp
// Bad

void fcn()
{
	/* ... */

	/* Always false */
	if(0)	/* Non-compliant */
	{
		/* ... */
	}

	/* Always true */
	if(1)	/* Non-compliant */
	{
		/* ... */
	}

	/* Always true */
	if(2)	/* Non-compliant */
	{
		/* ... */
	}

	/* ... */

}

// Good

void fcn()
{
	int flag;
	int var1;
	int var2;

	/* ... */

	if(flag)	/* Compliant */
	{
		/* ... */
	}

	if(var1)	/* Compliant */
	{
		/* ... */
	}

	if(var2)	/* Compliant */
	{
		/* ... */
	}

	/* ... */

}

```
---
