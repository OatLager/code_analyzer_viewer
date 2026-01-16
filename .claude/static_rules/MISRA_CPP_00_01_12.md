# MISRA_CPP_00_01_12

**Rationale:**
사용하지 않는 파라미터는 디자인 변경으로 인한 것이며, 이로 인해 실제 사용하는 함수 인자가 파라미터에 일치하지 않을 수 있다.

**Exception:**

**예시:**
[636] 가상함수와 가상함수를 오버라이딩한 함수들에서 사용하지 않는 인자 검사

```cpp
// bad
class A
{
public:
	virtual void withunusedpara ( uint16_t * para1,
		int16_t unusedpara ) = 0;
};
class B1: public A
{
public:
	virtual void withunusedpara ( uint16_t * para1,
		int16_t unusedpara ) /*non-compliant*/
	{
		*para1 = 1U;
	}
};
class B2: public A
{
public:
	virtual void withunusedpara ( uint16_t * para1,
		int16_t unusedpara ) /*non-compliant*/
	{
		*para1 = 1U;
	}
};

// good
class A
{
public:
	virtual void withoutunusedpara ( uint16_t * para1,
		int16_t & para2 ) = 0;
};
class B1: public A
{
public:
	virtual void withoutunusedpara ( uint16_t * para1,
		int16_t & para2 ) /*compliant*/
	{
		*para1 = 1U;
	}
};
class B2: public A
{
public:
	virtual void withoutunusedpara ( uint16_t * para1,
		int16_t & para2 ) /*compliant*/
	{
		para2 = 0;
	}
};

```

---
