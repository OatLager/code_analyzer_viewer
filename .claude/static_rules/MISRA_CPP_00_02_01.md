# MISRA_CPP_00_02_01

**Rationale:**
물리적 공간을 공유하는 객체들 간에 서로를 할당하면 정의되지 않은 동작을 할 가능성이 있습니다.

**Exception:**

**예시:**
[619] union 타입의 멤버끼리 할당 금지

```cpp
// Bad
struct s
{
	int m1 [20];
};

struct t
{
	int m2;
	struct s m3;
};

void func()
{
	union
	{
		struct s u1;
		struct t u2;
	} a;
	a.u2.m3 = a.u1; /* Non-compliant */
}

// Good
struct s
{
	int m1 [20];
};

struct t
{
	int m2;
	struct s m3;
};

void func()
{
	struct
	{
		struct s u1;
		struct t u2;
	} a;
	a.u2.m3 = a.u1; /* Compliant */
}

```

---
