# MISRA_CPP_09_03_03

**Rationale:**
static으로 선언할 수 있는 member 함수는 해당 함수를 static으로 한정하여 non-static data member에 접근하는 것을 막고 const로 선언할 수 있는 member 함수는 const로 선언하여 데이터의 값이 의도치 않게 변경되는 것을 막아야 합니다.

**Exception:**
[506] 클래스 데이터를 사용하지 않거나 static으로 선언된 변수만을 사용하는 member 함수는 static으로 선언해야 함


**예시:**

```cpp
// Bad
// Template primary
template <typename T>
class B
{
public:
	void shouldBeStaticMethod1() { staticInt; } 			/* Non-compliant */
	void shouldBeStaticMethod2() { staticInt++; } 			/* Non-compliant */
	void shouldBeStaticMethod3( int ) { staticInt = 3; } 	/* Non-compliant */
	void shouldBeStaticMethod4() { staticMethod(); } 		/* Non-compliant */

	static void staticMethod() {}

	void nonStaticMethod1() { intVal = 1; }
	void nonStaticMethod2() { intVal++; }
private:
	static int staticInt;
	int intVal;
};

// Template specialization
template <>
class B<int> {
public:
	void shouldBeStaticMethod1() { staticInt; } 			/* Non-compliant */
	void shouldBeStaticMethod2() { staticInt++; } 			/* Non-compliant */
	void shouldBeStaticMethod3( int ) { staticInt = 3; } 	/* Non-compliant */
	void shouldBeStaticMethod4() { staticMethod(); } 		/* Non-compliant */

	static void staticMethod() {}

	void nonStaticMethod1() { intVal = 1; }
	void nonStaticMethod2() { intVal++; }

private:
	static int staticInt;
	int intVal;
};

class PossibleConstClass
{
public:
	void shouldBeStaticMethod1() { staticInt; } 			/* Non-compliant */
	void shouldBeStaticMethod2() { staticInt++; }			/* Non-compliant */
	void shouldBeStaticMethod3( int ) { staticInt = 3; } 	/* Non-compliant */
	void shouldBeStaticMethod4() { staticMethod(); } 		/* Non-compliant */

	static void staticMethod() {}

	void nonStaticMethod1() { intVal = 1; }
	void nonStaticMethod2() { intVal++; }

private:
	static int staticInt;
	int intVal;
};

void main() {
	B< char* > b;
	b.shouldBeStaticMethod1();
	b.shouldBeStaticMethod2();
	b.shouldBeStaticMethod3(1);
	b.shouldBeStaticMethod4();

	b.nonStaticMethod1();
	b.nonStaticMethod2();
}

// Good
// Template primary
template <typename T>
class B
{
public:
	static void shouldBeStaticMethod1() { staticInt; } 			/* Compliant */
	static void shouldBeStaticMethod2() { staticInt++; } 		/* Compliant */
	static void shouldBeStaticMethod3( int ) { staticInt = 3; } /* Compliant */
	static void shouldBeStaticMethod4() { staticMethod(); } 	/* Compliant */

	static void staticMethod() {}

	void nonStaticMethod1() { intVal = 1; }
	void nonStaticMethod2() { intVal++; }
	void nonStaticMethod3() { this; } 							/* Compliant */

private:
	static int staticInt;
	int intVal;
};

// Template specialization
template <>
class B<int> {
public:
	static void shouldBeStaticMethod1() { staticInt; } 			/* Compliant */
	static void shouldBeStaticMethod2() { staticInt++; } 		/* Compliant */
	static void shouldBeStaticMethod3( int ) { staticInt = 3; } /* Compliant */
	static void shouldBeStaticMethod4() { staticMethod(); } 	/* Compliant */

	static void staticMethod() {}

	void nonStaticMethod1() { intVal = 1; }
	void nonStaticMethod2() { intVal++; }

private:
	static int staticInt;
	int intVal;
};

class PossibleConstClass
{
public:
	static void shouldBeStaticMethod1() { staticInt; } 			/* Compliant */
	static void shouldBeStaticMethod2() { staticInt++; } 		/* Compliant */
	static void shouldBeStaticMethod3( int ) { staticInt = 3; } /* Compliant */
	static void shouldBeStaticMethod4() { staticMethod(); } 	/* Compliant */

	static void staticMethod() {}

	void nonStaticMethod1() { intVal = 1; }
	void nonStaticMethod2() { intVal++; }

private:
	static int staticInt;
	int intVal;
};

void main() {
	B< char* > b;
	b.shouldBeStaticMethod1();
	b.shouldBeStaticMethod2();
	b.shouldBeStaticMethod3(1);
	b.shouldBeStaticMethod4();

	b.nonStaticMethod1();
	b.nonStaticMethod2();
}

```

---
