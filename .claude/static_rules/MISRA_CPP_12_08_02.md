# MISRA_CPP_12_08_02

**Rationale:**
추상 클래스는 상속에서 인터페이스 부분을 표현합니다. 이런 상속 관계에서 최상위 복사 생성자를 호출하게 된다면 그 하위 클래스들에서 구현해 놓은 구현체들은 무시한 채 기본 클래스의 객체만 복사되게 됩니다. ※ 컴파일러에 의해 자동적으로 생성되는 추상 클래스의 디폴트 복사 대입 연산자는 public으로 선언됩니다. 따라서, 명시적으로 접근 권한을 제한하기 위해 private이나 protected로 변경해야 합니다

**Exception:**

**예시:**
[607] 추상 클래스의 복사 대입 연산자는 protected 또는 private으로 선언되었는지 검사

```cpp
// bad
/*******************************************/
/* File: TP0607.c */

class B1
{
public:
	B1( );
	virtual void f( ) = 0;
	int getKind( ) const { return kind; }
	B1& operator= (const B1& rhs);	/* Non-compliant */

private:
	int kind;

};

class D1 : public B1
{
public:
	virtual void f( ) { }
	D1 & operator= ( D1 const & rhs );

private:
	int member;
};
/*******************************************/
/*******************************************/
/* File: TP0607_1.c */
class B2 /* Non-compliant */
{
public:
	B2( );
	virtual void f( ) = 0;
	// B2& operator= (const B2& rhs);	/* implicitly generated */
private:

};

class D2 : public B2
{
public:
	virtual void f( ) { }
};
/*******************************************/

// good
/*******************************************/
/* File: TP0607.c */

class B1
{
public:
	B1( );
	virtual void f( ) = 0;
	int getKind( ) const { return kind; }


private:
	int kind;
	B1 & operator= ( B1 const & rhs );	/* Compliant */
};

class D1 : public B1
{
public:
	virtual void f( ) { }
	D1 & operator= ( D1 const & rhs );

private:
	int member;
};
/*******************************************/
/*******************************************/
/* File: TP0607_1.c */
class B2 /* Compliant */
{
public:
	B2( );
	virtual void f( ) = 0;

private:
	B2& operator= (const B2& rhs);	/* explicitly generated */
};

class D2 : public B2
{
public:
	virtual void f( ) { }
};
/*******************************************/

```

---

### RTE_Buffer_Overrun
**Rationale:**
배열의 경계 외부를 참조하면 데이터를 손상시키거나, 프로그램이 중단될 수 있다.
배열의 최대 범위를 벗어나는 참조는 작동 중인 프로그램뿐만 아니라 다른 프로그램에도 영향을 줄 수 있을 정도로 매우 위험하다.
프로그램 보안과 관련하여 배열의 최대 범위를 벗어날 수 있는 가능성이 있는 프로그램 지점은 공격자가 스택 스매싱(stack smashing) 공격을 가능하게 하므로 위험하다.
프로그램에는 이러한 배열에 대한 잘못된 참조가 하나도 없어야 한다.

  타입 범위를 벗어나는 값 사용 금지(Overrun)
  타입 범위를 벗어나는 값 사용 금지(Underrun)
  배열의 최소 범위를 벗어나는 참조 금지
  memcpy 에 잘못된 크기의 인자 사용 금지

**Exception:**


**수정 방법:**


**예시:**
```cpp
// Before


// After

```

---

---

**Rationale:**
부호 있는 타입으로부터 부호 없는 타입으로의 변환은 대부분 프로그래머의 실수 이거나 개발자의 예상과 다를 수 있으므로 사용을 자제해야 합니다.

**Exception:**

**수정 방법:**

**예시:**
[46] complex expression의 integer type의 부호 명시적 변환 금지

```cpp
// bad
signed short s16a = 2;
signed short s16b = 3;
unsigned short u16a;

u16a = (unsigned short)(s16a + s16b);   /* Not compliant */


// good
signed short s16a = 2;
signed short s16b = 3;
signed short s16c;

s16c = s16a + s16b;   /* Compliant */

```

---

---


### [추가 규칙]
**Rationale:**

**Exception:**

**수정 방법:**

**예시:**
```cpp
// bad


// good

```

---


## 수정 히스토리
- [ ] YYYY-MM-DD: 초기 문서 생성
