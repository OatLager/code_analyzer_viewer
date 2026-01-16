# MISRA_CPP_00_01_01

**Rationale:**
도달 불가능한 코드(unreachable code)는 코드에 도달할 수 있는 경로가 하나도 없는 코드입니다. 이런 코드가 존재할 때, 이것이 의도적인 것인지, 적절한 경로가 우연히 빠진 것인지 확실하지 않습니다.

컴파일러는 이러한 구조를 위한 코드를 생성하지 않으며, 의도하여 도달 불가능한 코드를 작성하였더라도 최종 실행 코드에는 반영되지 않습니다. 편집 과정에서 빠진 문장(statements)이 보통 도달 불가능한 코드입니다.

**Exception:**


**예시:**
[75] 함수 내 도달 불가능한 코드 사용 금지

```cpp
// Bad
static void bad_1401_exit ( uint32_t bad_1401_z )
{
   use_uint32 ( bad_1401_z );
   return;
   use_uint32 ( bad_1401_z );     		/* Non-compliant */ /* unreachable */
}

void bad_1401_case()
{	...
	switch ( bad_1401_x )
	{
		case 1U:
			use_uint32 ( bad_1401_x );
	    break;
			/* Missing case */
			use_uint32 ( bad_1401_x );  /* Non-compliant */ /*  unreachable */
		break;
	}
	...
}

// Good
/* Compliant */
static void good_1401_exit ( uint32_t good_1401_z )
{
   use_uint32 ( good_1401_z );
   return;
}

/* Compliant */
void good_1401_case()
{
	...
	switch ( good_1401_x )
	{
		case 1U:
			use_uint32 ( good_1401_x );
	    break;
		case 2U:
			use_uint32 ( good_1401_y );
		break;
	}
	...
}

```

---
