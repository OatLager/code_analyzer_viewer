# MISRA_CPP_05_03_01

**Rationale:**
이러한 연산자들의 피연산자 타입이 bool이 아닌 경우, 그 의미가 의도와 다를 수 있습니다. &, |, ~ 연산자와 &&, ||, ! 연산자는 쉽게 혼동할 수 있기 때문에 이러한 규칙이 필요합니다.

**Exception:**

**예시:**
[553] && 와 ||와 ! 연산자의 피연산자는 bool 타입이어야 함

```cpp
// bad
bool boolFunc();

class BoolClass {
public:
	bool isEmpty() {
		return false;
	}
};

void func()
{
	int a, b, c, d;
	a = b = c = d = 0;
	int* ptr = 0;
	unsigned char u8_a = 0;

	if( 1 && ( c < d ) ) {		/* Non-compliant */
		return;
	}
	if( (a < b) && (c + d) ) {	/* Non-compliant */
		return;
	}
	if( u8_a && ( c + d ) ) {	/* Non-compliant */
		return;
	}
	if( !0 ) {					/* Non-compliant */
		return;
	}
	if( ! ptr ) {				/* Non-compliant */
		return;
	}
}

bool boolFunc() {
	return false;
}

// good
bool boolFunc();

class BoolClass {
public:
	bool isEmpty() {
		return false;
	}
};

void func()
{
	int a, b, c, d;
	a = b = c = d = 0;
	int* ptr = 0;
	unsigned char u8_a = 0;

	if( (a < b) && (c < d) ) {	/* Compliant */
		return;
	}
	if( ! false ) {				/* Compliant */
		return;
	}
	if( ! boolFunc() ) {		/* Compliant */
		return;
	}
	BoolClass bc;
	if( ! bc.isEmpty() ) {		/* Compliant */
		return ;
	}
}

bool boolFunc() {
	return false;
}

```

---
