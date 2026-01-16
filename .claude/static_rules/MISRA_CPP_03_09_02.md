# MISRA_CPP_03_09_02

**Rationale:**
기본 숫자 타입인 char, int, short, long, float, double, long duble 대신 크기를 표현한 typedef를 사용해야 한다. 개발자는 typedef를 선언할 때, 타입들의 실제 구현을 알아야 한다.

**Exception:**
1. wchar_t 타입은 항상 wide character를 지원하는 타입에 매핑되기 때문에 typedef가 필요하지 않다.
2. 부호 없는 char 타입일 경우 크기와 부호 유무를 typedef에 표시하지 않아도 된다.

**예시:**
[17] basic numerical type 사용 금지

```cpp
// Bad
	typedef int myint_t;  /* Not compliant */
	typedef unsigned int myint32_t;  /* Not compliant */
	...
	int integer63;  /* Not compliant */

// Good
	typedef int int32_t;  /* Compliant */
	typedef unsigned int uint32_t;  /* Compliant */
	typedef char char_t; /*Compliant by Exception*/
	...
	int32_t my_integer; /* Compliant */
	uint32_t my_int;   /* Compliant */

```

[144] basic numerical type에 대한 alias 타입은 크기와 부호를 나타내야 함

```cpp
// Bad
typedef signed int int_type;         /* Not compliant */
typedef unsigned short ushort_type;  /* Not compliant */

// Good
typedef signed int sint32_type;         /* Compliant */
typedef unsigned short uint16_type;     /* Compliant */

```
---
