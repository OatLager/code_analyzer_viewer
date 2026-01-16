# MISRA_CPP_00_01_05

**Rationale:**
타입이 선언되었지만 사용하지 않는다면, 리뷰어에게는 타입이 쓸모없는 것인지 또는 실수로 쓰이지 않은 것인지에 대한 여부가 확실하지 않다. 따라서, 사용되지 않은 타입은 삭제하는 것이 좋다.

**Exception:**

**예시:**
[618] 선언되었으나 사용하지 않은 타입 검사

```cpp
// Bad
int unusedType() {
	typedef int local_type; // Non-Compliant
	return 0;
}

typedef int global_type; // Non-Compliant

class A {
public:
	typedef int class_scope_type; // Non-Compliant
	A(){}
};

// Good
int unusedType() {
	typedef int local_type;
	local_type t = 0; /*Compliant*/
	return t;
}

typedef int global_type;

global_type t = 1; /*Compliant*/

class A {
public:
	typedef int class_scope_type;
	A(){
		class_scope_type t_ = 3; /*Compliant*/
	}
};

typedef int global_type2;

void func() {
	global_type2 t2; /*Compliant*/
	t2 = 3;
}

```

---
