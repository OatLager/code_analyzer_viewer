# MISRA_CPP_05_02_01

**Rationale:**
괄호를 사용하는 것은 코드 가독성에도 좋고, 코드를 작성한 개발자의 의도를 알아차리는 데에도 중요한 역할을 한다.

**Exception:**
표현식이 logical &&, 또는 logical ||만으로 이루어져 있다면 추가적인 괄호는 필요하지 않다. (후위 표현식(postfix-expression): 일차식(primary-expression) 또는 일차식에 후위 연산자가 붙은 표현식)

**예시:**
[552] && 과 || 의 피연산자로 postfix-expression이 사용되었는지 검사

```cpp
// bad
class bad {
public:
	int i1;
	int i2;
	bad() : i1(0), i2(0) {}
};

void func() {
	int x, y, z;
	int c1, c2, c3;
	x = y = z = c1 = c2 = c3 = 0;
	int a[] = {1, 2, 3};

	bool ishigh = true;

	if( x == 0 && ishigh ) {}	/* Non-Compliant */
	if(x || y && z) {}			/* Non-Compliant */
	if(x && !y) {}				/* Non-Compliant */

	if( (x > c1) && (y > c2) || (z > c3) ) {}	/* Non-Compliant */

	return;
}

// good
class good {
public:
	int i1;
	int i2;
	good() : i1(0), i2(0) {}
};

void func() {
	int x, y, z;
	int c1, c2, c3;
	x = y = z = c1 = c2 = c3 = 0;
	int a[] = {1, 2, 3};

	bool ishigh = true;

	if( ( x == 0) && ishigh) {} /* Compliant */
	if(x || y || z) {}			/* Compliant */
	if(x || (y && z)) {}		/* Compliant */
	if(x && (!y)) {}			/* Compliant */
	if(a[2] && x) {}			/* Compliant */
	if(x++ && y--) {}			/* Compliant */
	if(short(x) && y) {}		/* Compliant */

	if( (x > c1) && (y > c2) && (z > c3) ) {}	/* Compliant */
	if( (x > c1) && ( (y > c2) || (z > c3))) {}	/* Compliant */

	good* t = new good();

	if(t->i1 && t->i2) {}		/* Compliant */
	if((*t).i1 && x) {}			/* Compliant */
	if(t->i1++ && y) {}			/* Compliant */

	return;
}

```

---
