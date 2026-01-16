# MISRA_CPP_07_02_01

**Rationale:**
underlying type이 enum인 수식이 해당 enum에 속하지 않은 값을 가지는 경우는 표준에 명시되지 않은 동작을 하게 된다. 따라서 enum 타입에 속하지 않은 값을 가지면 안 된다.

**Exception:**


**예시:**
[563] underlying type이 enum인 수식은 해당 enum에 속한 값들만 가져야 함

```cpp
// Bad
typedef enum e1 { enum1_E1=0, enum1_E2, enum1_ERROR } enum1;

enum1 convert ( short v )
{
	enum1 result = enum1_ERROR;
	switch ( v )
	{
	case 0: { result = enum1_E1; break; }
	case 1: { result = enum1_E2; break; }
	case 2: { result = enum1_ERROR; break; }
	case 3: { result = static_cast<enum1>(v); break; } 	/* Non-compliant */
	default: { throw; break; }
	}
	return result;
}

// Good
typedef enum e1 { enum1_E1=0, enum1_E2, enum1_ERROR } enum1;

enum1 convert ( int16_t v )
{
	enum1 result = enum1_ERROR; 		  /* Compliant */
	switch ( v )
	{
	case 0: { result = enum1_E1; break; } /* Compliant */
	case 1: { result = enum1_E2; break; } /* Compliant */
	default: { throw; break; }
	}
	return result;
}

```

---
