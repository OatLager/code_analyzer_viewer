# MISRA_CPP_07_01_01

**Rationale:**
만약 어떤 변수의 값이 수정될 필요가 없다면 const 키워드를 명시하여 수정되지 않도록 선언해야 한다.

**Exception:**


**예시:**
[559] 값이 변경되지 않는 변수가 const로 선언되어 있는지 검사

```cpp
// Bad
void b( void* );

int f( int* p1, // Not-Compliant
	int* const p2,
	void* p3)
{

	*p1 = 10;
	*p2 = 10;
	b( p3 );
	int i = 0; // Not-Compliant
	return i;
}

int f2( int i1,
	int i2 ) { // Not-Compliant
		i1 = 3;
		return 0;
}

// Good
void b( int* );

int f( int* p1,
	int* const p2,
	int* const p3)
{

	*p1 = 10;
	p1 = p2;
	*p2 = 10;
	b( p3 );
	int i = 0;
	++i;
	return i;
}

```

---
