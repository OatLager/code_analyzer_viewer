# MISRA_CPP_07_03_01

**Rationale:**
namespace를 이용하여 함수, 변수 등을 관리하면 lookup 하는 동안 검사해봐야 하는 엔티티의 수를 줄여 주고, 개발자가 기대한 이름을 찾는 것을 보장할 수 있도록 도와줍니다. 따라서 main 함수, namespace 선언들, extern C를 제외한 다른 선언은 전역에 존재하지 않아야 합니다.

**Exception:**
규칙 3-9-2를 준수하는 정의된 타입은 전역 namespace에 존재할 수 있습니다.

**예시:**
[564] 전역 namespace에는 main, namespace, extern C 선언만 있어야 함

```cpp
// bad
int global_int; 			/* Non-compliant */

void globalVoidFunc(); 		/* Non-compliant */

void globalVoidFuncDef() {} /* Non-compliant */

void main() {}

class A { 					/* Non-compliant */
public:
	void funcA(){}
	void funcB();
};

void A::funcB() {}

// good
void main() { 	/* Compliant */

}

extern "C" { 	/* Compliant */
	void func();
}

namespace { 	/* Compliant */
	int int_val;
	void voidFunc();
	void voidFuncDef() {}
}
```

---
