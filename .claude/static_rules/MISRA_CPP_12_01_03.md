# MISRA_CPP_12_01_03

**Rationale:**
explicit 키워드는 생성자가 기본 타입을 클래스 타입으로 암시적으로 변경하는 것을 막습니다.

**Exception:**

**예시:**
[606] 하나의 기본 타입의 매개변수를 갖는 호출 가능한 생성자들은 explicit으로 선언되었는지 검사

```cpp
// bad
/*******************************************/
/* File: TP0606.c */

class C
{
public:
	C ( int a ) // Non-compliant
	{

	}
};
/*******************************************/
/*******************************************/
/* File: TP0606_1.c */
class A
{
public:
	A( int a )	/* Non-compliant */
	{
		var1 = a;
		var2 = 'A';
	}

	A( char b )	/* Non-compliant */
	{
		var2 = b;
		var1 = 1;
	}

	A( int a, char b )
	{
		var1 = a, var2 = b;
	}

private:
	int var1;
	char var2;
};
/*******************************************/

// good
/*******************************************/
/* File: TP0606.c */

class C
{
public:
	explicit C ( int a )	// Compliant
	{

	}
};
/*******************************************/
/*******************************************/
/* File: TP0606_1.c */
class A
{
public:
	explicit A( int a )	/* Compliant*/
	{
		var1 = a;
		var2 = 'A';
	}

	explicit A( char b )	/* Compliant */
	{
		var2 = b;
		var1 = 1;
	}

	A( int a, char b )
	{
		var1 = a, var2 = b;
	}

private:
	int var1;
	char var2;
};
/*******************************************/

```

---
