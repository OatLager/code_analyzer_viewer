# MISRA_CPP_02_05_01

**Rationale:**
digraphs는 다음과 같다.

'<%, %>, <:, :>, %:, %:%:'

digraphs는 개발자의 의도와는 다를 수 있다.

**Exception:**

**예시:**
[534] digraph 사용 금지

```cpp
// Bad
class MyClass{
	void func(int <:10:> i){	/* not compliant */
		int j <:10:>;	/* not compliant */
		string a = "%:";	/* not compliant */
		string b = "<%10%>";	/* not compliant */
	}
};

// Good
class MyClass{
	void func(int [10] i){	/* compliant */
		int j [10];	/* compliant */
		string a = "#";	/* compliant */
		string b = "{10%}";	/* compliant */
	}
};

```

---
