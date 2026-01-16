# MISRA_CPP_00_01_10

**Rationale:**
호출되지 않는 함수 또는 프로시져는 삭제돼도 프로그램의 실행 의미에 전혀 영향을 주지 않는다. 하지만, 이런 함수나 프로시져는 유지 보수를 필요하게 만들고 코드를 읽을 때 혼동을 야기한다. 따라서 프로그램에서 사용하지 않는 함수나 프로시져는 제거하는 것이 좋다.

**Exception:**
사용되지 않는 프로토타입에 경우 이 규칙을 위반하지 않는다.

**예시:**
[76] 사용되지 않은 함수 검출 (검출 대상 함수 조건 : static_only)

```cpp
// Bad
static void f1 ( uint32_t z ) /*Non-compliant*/
{
   use_uint32 ( z );
   return;
   unUsedFcn();     /* unreachable */
}

void f2()
{	...
	switch ( uint32_t test )
	{
		case 1U:
			use_uint32 ( test );
	    break;
			/* Missing case */
			unUsedFcn(); /*  unreachable */
		break;
	}
	...
}

/* Non-compliant */
void unUsedFcn()
{
	/* ... */
}

// Good
void unUsedFcn(); //Compliant prototype
static void f1 ( uint32_t z )//Compliant
{
    use_uint32 ( z );
    return;
}
void f2()
{	...
 	switch ( uint32_t test )
 	{
 		case 1U:
 			f1( test );//Compliant
 	    break;
 	}
 	...
}

```

---
