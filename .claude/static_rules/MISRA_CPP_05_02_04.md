# MISRA_CPP_05_02_04

**Rationale:**
C-스타일 변환과, 변환 생성자를 호출하지 않는 함수형 표기 변환은 관련 없는 타입 간의 변환을 가능하게 하기 때문에 사용하면 안 된다.

**Exception:**
void로의 C-스타일 변환은 non-void 함수 호출의 반환 값이 무시된다는 것을 확인하기 위해 쓰일 수 있다. 그리고 explicit 생성자 호출 또한 허용한다.

See also
ISO/IEC 14882:2003 [1] §5.2.3, §5.4

**예시:**
[431] C 스타일 변환 수식 금지(단, 반환 타입이 void가 아닌 함수를 void로의 명시적 타입 변환은 허용)

```cpp
// Bad
void checkCStyleCast()
{
	int firstNumber, secondNumber;
	double result = ((double)firstNumber)/secondNumber; /** not compliant */
}

// Good
void checkCStyleCast()
{
	int firstNumber, secondNumber;
	double result = static_cast<double>(firstNumber)/secondNumber; /* Compliant */
}

```

---
