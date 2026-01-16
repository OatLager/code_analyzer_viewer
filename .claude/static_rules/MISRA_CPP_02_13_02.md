# MISRA_CPP_02_13_02

**Rationale:**
0으로 시작하는 상수는 8진수로 취급합니다. 따라서 개발자가 의도한 10진수와는 다른 값이 들어갈 수 있습니다.

8진수 확장 문자열의 마지막에 10진수가 들어가거나(8,9) 의도하지 않은 문자가 할당될 수 있습니다.

정수형 상수 0은 8진수 상수이지만 예외입니다. '\0' 만이 유일하게 허락되는 8진수 확장 문자열입니다.

**Exception:**

**예시:**
[6] 8진수 상수와 8진수 escape 문자열 사용 금지 (문자열 검사: ON)

```cpp
// Bad
   char_t * n_octal_point = "abc\017";           /* Non-compliant */
   n_octal_const = 017;                          /* Non-compliant */
   use_int8 ( n_octal_const );
   n_octal_const = 00;                           /* Non-compliant */
   use_int8 ( n_octal_const );
   n_octal_const = 0017;                         /* Non-compliant */
   use_int8 ( n_octal_const );
   n_octal_escape = '\01';                       /* Non-compliant */
   use_char ( n_octal_escape );

// Good
	int8_t octal_const, n_octal_const;
	char_t octal_escape, n_octal_escape;

	octal_const = 17;      /* Compliant */
	octal_const = 0x17;    /* Compliant */
	octal_const = 0;       /* Compliant */
	octal_escape = '\0';   /* Compliant */

```

---
