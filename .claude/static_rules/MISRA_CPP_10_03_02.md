# MISRA_CPP_10_03_02

**Rationale:**
virtual 함수를 하위 클래스가 상속받는 경우 virtual 키워드를 명시하지 않아도 결과에는 아무런 차이가 없다. 그러나, virtual 함수를 상속받을 때에는 virtual 키워드를 사용하여 해당 함수가 virtual이었는지 상위의 클래스를 확인해보아야 하는 필요성을 없애야 한다.

**Exception:**

**예시:**
[382] virtual 함수를 상속받은 함수에 virtual 속성을 명시하였는지 검사

```cpp
// bad
class BCLASS
{
public:
	virtual ~BCLASS() = 0;
	virtual    void memberfcn();
protected:
	BCLASS();
};

class DCLASS : public BCLASS
{
public:
	virtual ~DCLASS();
	void memberfcn();   // Non-compliant
protected:
	DCLASS() : BCLASS() {}
};

// good
class BCLASS
{
public:
	virtual ~BCLASS() = 0;
	virtual    void memberfcn();
protected:
	BCLASS();
};

class DCLASS : public BCLASS
{
public:
	virtual ~DCLASS();
	virtual void memberfcn();   // Compliant
protected:
	DCLASS() : BCLASS() {}
};

```

---
