# MISRA_CPP_02_10_06

**Rationale:**
C++에서는 C 호환성 때문에 같은 식별자를 타입과 변수, 혹은 타입과 함수에 사용 가능하다. 이는 개발자에게 혼란을 줄 수 있다.

**Exception:**

**예시:**
[571] 변수나 함수의 타입과 식별자가 같은지 검사

```cpp
// Bad
typedef struct st{	/* not compliant */
	int x;
	int y;
	int z;
} st;

struct s{
	int a;
	int b;
	int c;
} s;	/* not compliant */

// Good
typedef struct st{	/* compliant */
	int x;
	int y;
	int z;
} st_s;

struct s{
	int a;
	int b;
	int c;
} s_s;	/* compliant */

```

---
