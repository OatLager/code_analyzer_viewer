# MISRA_CPP_00_01_09

**Rationale:**
실행되는 코드를 제거해도 프로그램의 결과에 영향을 미치지 않을 때, 이러한 코드들이 dead 코드를 구성합니다(redundant 코드로도 알려져 있다). 이는 reviewer가 보기에 의도한 것인지 실수인지 명확하지 않습니다.

**Exception:**

**예시:**
[627] dead 코드 사용 금지

```cpp
// Bad
/* There shall be no dead code. */
int func(int param)
{
	int local = 10;
	param = param + local;
	local = param;	/* Non-compliant */ /* dead code */
	if( local == 0 )
	{
		++local;
	}
	return param;
}

// Good
/* There shall be no dead code. */
int func(int param)
{
	int local = 10;
	param = param + local;
	return param;
}

```

---
