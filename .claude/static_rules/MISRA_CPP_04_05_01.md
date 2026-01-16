# MISRA_CPP_04_05_01

**Rationale:**
논리 연산자(&&)와 비트 연산자(&)를 자주 혼동하는 경우가 있기 때문에, bool 타입의 피연산자를 대입 연산자, 논리 연산자, 관계 연산자, 참조 연산자나 조건 연산자가 아닌 연산자와 사용하는 것은 개발자의 실수일 수 있으므로 확인이 필요합니다.

**Exception:**

**예시:**
[147] effectively boolean은 &&, ||, !, =, ==, !=, ?: 가 아닌 다른 연산의 피연산자로 사용 금지

```cpp
// Bad
typedef unsigned char bool_t;

bool_t boolean_a;          	/* boolean by enforcement */
bool_t boolean_b;          	/* boolean by enforcement */

if( boolean_a & boolean_b ) /* Non-compliant */ /* bitwise operation on Boolean operands */
{
}

// Good
if( boolean_a && boolean_b )      /* Compliant */
{
}
```

---
