# MISRA_CPP_02_07_03

**Rationale:**
주석은 소스에서 제거하지 않은 코드의 상태만 설명해야 한다. 주석 처리한 코드 뭉치는 코드를 관리할 때 혼란을 줄 수 있다. 더 나은 방법은 소스 코드의 변한 기록을 남기는 것이다.

**Exception:**

**예시:**
[537] 중첩된 CPP 스타일 주석 사용 금지

```cpp
// Bad
void func(void)
{
	// ++i; // not compliant
}

// Good
void func(void)
{
	// record history is better.
}

```

---
