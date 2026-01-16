# MISRA_CPP_02_13_04

**Rationale:**
literal의 접미사에 대문자를 사용하면'1' 과 'l'(el) 사이의 혼동을 없앨 수 있습니다.

See also
ISO/IEC 14882:2003 [1] §2.13

**Exception:**

**예시:**
[538] literal의 접미사가 대문자인지 검사

```cpp
// Bad
class MyClass{
	void func()
	{
		const int d = 0l; 					/* Non-compliant */
		const unsigned int a = 0u;			/* Non-compliant */
		const unsigned long int b = 0Ul; 	/* Non-compliant */
		const float c = 3.2f; 				/* Non-compliant */
	}
};

// Good
class MyClass{
	void func()
	{
		const int d = 0L; 					/* Compliant */
		const unsigned int a = 0U;			/* Compliant */
		const unsigned long int b = 0UL; 	/* Compliant */
		const float c = 3.2F; 				/* Compliant */
	}
};

```

---
