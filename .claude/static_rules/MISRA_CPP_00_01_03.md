# MISRA_CPP_00_01_03

**Rationale:**
프로젝트 내에서 선언하고 사용하지 않는 변수는 제거해도 프로그램 동작에 영향이 없으며, 이는 잘못된 변수 이름이 어딘가에서 사용되었다는 것을 가리킨다. 이러한 선언을 제거하는 것은, 정확한 변수 대신에 잘못된 변수가 이후에 사용될 가능성을 줄입니다.

비트 필드 내에서 패딩(padding)을 사용했다면 padding 멤버는 사용되지 않을 것이고, 해당 규칙의 검출을 피하기 위하여 unnamed 이어야 합니다

**Exception:**

**예시:**
[617] 미사용 변수 검사

```cpp
// Bad
void func1()
{
	int unused;	/* Non-compliant */
}
void func2()
{
	struct tag
	{
		int a;
		int b;	/* Non-compliant */
		int c;
	} st;
	st.a = 0;
	st.c = 0;
}

// Good
void func1()
{
	int used;		/* Compliant */
	++used;
}

void func2(){
	struct tag
	{
		int a;
		int : 1;  	/* Compliant */
		int c;
	} st;
	st.a = 0;
	st.c = 0;
}

```

---
