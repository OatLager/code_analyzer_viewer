# MISRA_CPP_04_05_02

**Rationale:**
enum 타입에는 [], =, ==, != , <, <=, >, >= 외의 연산자는 사용하면 안 된다. enum은 구현에 따라 정의(implementation-defined) 되므로 산술 연산에 사용하면 안 된다.

**Exception:**
[611] enum 타입 표현식이 특정 built-in 연산자의 피연산자로 사용되었는지 검사

**예시:**
```cpp
// Bad
enum COLOR { RED, BLUE, BLACK } color;

void test() {
	if( ( RED + BLUE ) == color ) ; // Not-Compliant
}

// Good
enum COLOR { RED, BLUE, BLACK } color;

void test() {
	if( RED == color ) ; //Compliant
	if( RED < BLUE ) ; //Compliant
	int i;
	if( i != RED ) ; //Compliant
}

```

---
