# MISRA_CPP_09_05_01

**Rationale:**
union은 경우에 따라 적절치 못한 값으로 해석될 수 있고 이는 큰 문제를 야기할 수 있다. 따라서 union을 사용하지 않아야 한다.

**Exception:**


**예시:**
[111] union 타입 사용 금지

```cpp
// Bad
union A {	/* Not compliant */
	int i;
	char c;
};


void test() {
	A a;	/* Not compliant */

}

// Good
class A {	/* Compliant */
	int i;
	char c;
};


void test() {	/* Compliant */
	A a;
}

```

---
