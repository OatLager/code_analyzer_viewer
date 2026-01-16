# MISRA_CPP_02_10_03

**Rationale:**
class, union이나 enum의 이름을 다른 타입의 이름이나 목적으로 사용하면 개발자에게 혼란을 줄 수 있다.

같은 프로젝트 안의 class, union이나 enum의 이름은 중복 사용해서는 안 된다.

정의가 헤더 파일에 존재하고 헤더 파일을 여러 소스 파일에서 가져다 사용하는 경우는 예외이다.

**Exception:**

**예시:**
[9] typedef 이름이 unique identifier인지 검사

```cpp
// Bad
void  misra_5_3_bad()
{
    {
        typedef double float64_t;
    }
    {
        typedef double float64_t; /* Non-Compliant - duplicate definition */
    }
}

// Good
void  misra_5_3_good()
{
	{
		typedef double float64_t;
	}
	{
		typedef double other_float64_t;           /* Compliant */
	}
}

```

---
