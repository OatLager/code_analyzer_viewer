# MISRA_CPP_08_05_01

**Rationale:**
이 규칙의 의도는 모든 변수가 읽히기 전에 쓰여야 한다는 것이다. 반드시 선언 시 초기화를 해야 하는 건 아니다.

ISO/IEC 14882:2003[1]에 의하면, static storage duration을 갖는 변수들은 명시적 초기화가 없으면 자동으로 0으로 초기화된다고 한다. 그런데 현실적으로는 많은 임베디드 환경들이 이렇게 구현되어 있지 않다. static storage duration은 static storage 클래스 명시자로 선언된 혹은 external linkage를 갖는 모든 변수들의 속성이다. automatic storage duration을 갖는 변수들은 보통 자동으로 초기화되지 않는다.

각 클래스 생성자는 모든 non-static 멤버를 초기화해야 한다.

**Exception:**

**예시:**
[35] 변수 사용 전에 값 할당이 이루어져야 함

```cpp
// bad
	int32_t         bad_0901_5;
	int32_t         bad_0901_x;
	struct bad_0901_str_type bad_0901_str_auto;
	int32_t         bad_0901_auto;
	...
	bad_0901_1 = bad_0901_5;	/* Not compliant */

// good
	int32_t         good_0901_1   = get_int32 ( );
	int32_t         good_0901_2;
	...
	good_0901_2 = get_int32 ( );	/* Initialisation before usage.   */
	...
	use_int32 ( good_0901_1 );   /* Compliant */
	use_int32 ( good_0901_2 );   /* Compliant */
```

[312] 변수 사용 전에 값 할당이 이루어져야 함.(Control flow 고려)(옵션 : all)
```cpp
// bad
void func(int input) {
	int var_01;

	if(getflag(input)) {

		var_01 = 0;
	}

	++var_01;	/* Non-Compliant */
}

// good
void func(int input) {
	int var_01;

	if(getflag(input)) {
		var_01 = 0;
	} else {
		var_01 = 1;
	}

	++var_01;	/* Compliant */
}

```

[447] 모든 클래스의 멤버는 생성자의 초기화 리스트 또는 생성자에서 초기화 해야 함(옵션: all)

```cpp
// bad

class Base {
public:
	Base() {}
	virtual ~Base() {}
};

class A : public Base {
public:

	int x; /*non-compliant*/
	int y; /*non-compliant*/
	char c; /*non-compliant*/
};

class B : public A{
public:
	B(){}
	virtual ~B(){} /*non-compliant*/
	int bx;
};

// good

class Base {
public:
	Base() {}
	virtual ~Base() {}
};

class A : public Base {
public:
	A(): x(0), y(0){
		c = 'c';
	}
	virtual ~A(){}

	int x; /*compliant*/
	int y; /*compliant*/
	char c; /*compliant*/
};

class B : public A{
public:
	B(){ bx = 1; } /*compliant*/
	virtual ~B(){}
	int bx;
};

```
---
