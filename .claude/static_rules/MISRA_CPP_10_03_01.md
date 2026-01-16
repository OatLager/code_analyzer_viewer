# MISRA_CPP_10_03_01

**Rationale:**
이 규칙의 주 목적은 유지보수자와 리뷰어들에게 명확성을 제공하는 데 있다. 클래스 상속의 어떤 지점에서도 한 클래스의 function이 수행됨을 보장함으로써 애매함을 없앨 수 있다. 부수적으로, 클래스들이 다이아몬드 상속관계를 가지고 있다면, call by dominance에 의해 개발자의 의도와 다른 함수를 호출할 수 있기에 위험하지만 이 규칙을 통해 이러한 call by dominance를 방지한다.

**Exception:**
소멸 자는 클래스 계층 구조의 여러 멤버 내에서 virtual로 선언될 것이다.
만약 함수가 순수 함수로 선언되어 있고 같은 클래스 내에 정의되어 있다면, 이 규칙에서 그 정의는 무시된다.

**예시:**
[549] 상속 계층을 따라 각 virtual function의 정의는 하나씩만 존재해야 함

```cpp
// bad
/*******************************************/
/* File: TP0549.c */
class A
{
public:
	virtual void f1( ) = 0;
	virtual void f2( ) = 0;
	virtual void f3( ) { }
	virtual void f4( ) = 0;

	virtual ~A( );
};

// A::f1 is both pure and has a definition
void A::f1( )
{
}

// A::f4 is both pure and has a definition
void A::f4( )
{
}

class B : public A
{
public:
	/* virtual void f1( ) = 0; */
	virtual void f2( ) { }
	virtual void f3( ) { }	/* Non-compliant : f3 defined in A and B */
	virtual void f4( ) = 0;

	virtual ~B( );
};

// Compliant by exception : f4 defined in A but also declared pure in A
void B::f4( )
{
}

class C : public B
{
public:
	virtual void f1( ) { }
	virtual void f2( ) { }	/* Non-compliant : f2 defined in B and C and not declared pure in B */

	virtual void f4( ) { }	// Compliant by exception : f4 defined in A and B but also declared pure in A and B
};

class D : public C
{
public:
	virtual void f1( ) { }	/* Non-compliant : f1 defined in C and D as well as A */



	virtual ~D( );
};
/*******************************************/
/*******************************************/
/* File: TP0549_1.c */
// "call by dominance" example

class V
{
public:
	virtual void foo()
	{
	}
};

class B1 : public virtual V
{
public:
	virtual void foo()	// Non-compliant
	{
	}
};

class B2 : public virtual V
{
public:
	void f1()
	{
		foo();	// V::foo would appear to be the only candidate to be called here
	}
};

class D : public B1, public B2
{
public:
	void f2()
	{
		f1();
	}
};

int main()
{
	B2 b2;
	b2.f1();	// calls V::foo by normal inheritance rules

	D d;
	d.f2();		// calls B2::f1 which now calls B1::foo "by dominance"
	d.f1();		// also calls B1::foo "by dominance"

	return 0;
}
/*******************************************/

// good
/*******************************************/
/* File: TP0549.c */
class A
{
public:
	virtual void f1( ) = 0;
	virtual void f2( ) = 0;
	virtual void f3( ) { }
	virtual void f4( ) = 0;

	virtual ~A( );
};

// A::f1 is both pure and has a definition
void A::f1( )
{
}

// A::f4 is both pure and has a definition
void A::f4( )
{
}

class B : public A
{
public:
	/* virtual void f1( ) = 0; */
	virtual void f2( ) { }
	// virtual void f3( ) { }	/* Compliant  */
	virtual void f4( ) = 0;

	virtual ~B( );
};

// Compliant by exception : f4 defined in A but also declared pure in A
void B::f4( )
{
}

class C : public B
{
public:
	virtual void f1( ) { }
	// virtual void f2( ) { }	/* Compliant */

	virtual void f4( ) { }	// Compliant by exception : f4 defined in A and B but also declared pure in A and B
};

class D : public C
{
public:
	// virtual void f1( ) { }	/* Compliant */



	virtual ~D( );
};
/*******************************************/
/*******************************************/
/* File: TP0549_1.c */
// "call by dominance" example

class V
{
public:
	virtual void foo()
	{
	}
};

class B1 : public virtual V
{
public:



};

class B2 : public virtual V
{
public:
	void f1()
	{
		foo();	// V::foo would appear to be the only candidate to be called here
	}
};

class D : public B1, public B2
{
public:
	void f2()
	{
		f1();
	}
};

int main()
{
	B2 b2;
	b2.f1();	// calls V::foo by normal inheritance rules

	D d;
	d.f2();		// calls B2::f1 which now calls B1::foo "by dominance"
	d.f1();		// also calls B1::foo "by dominance"

	return 0;
}
/*******************************************/

```

---
