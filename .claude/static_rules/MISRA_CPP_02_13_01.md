# MISRA_CPP_02_13_01

**Rationale:**
정의하지 않은 확장 문자열은 정의하지 않은 행위(undefined behaviour)를 유발한다. ISO/IEC 14882:2003에서 정의한 확장 문자열만 사용해야 한다.
(\', \?, \\, \t, \v, \f, \a, \b, \n, \r, \0)

See also
Rule 2-13-2

**Exception:**

**예시:**
[5] 허용 가능한 escape 문자 ("'?\tvfabnr0oOxX)

```cpp
// Bad
use_char ( '\c' );    /* Not compliant */
use_char ( '\d' );    /* Not compliant */
use_char ( '\e' );    /* Not compliant */
use_char ( '\g' );    /* Not compliant */
use_char ( '\h' );    /* Not compliant */
...
use_char ( '\i' );    /* Not compliant */
use_char ( '\T' );    /* Not compliant */
use_char ( '\U' );    /* Not compliant */
use_char ( '\V' );    /* Not compliant */

// Good
use_char ( '\x01' );  /* Compliant */
use_char ( '\x12' );  /* Compliant */
use_char ( '\'' );  /* Compliant */
use_char ( '\"' );  /* Compliant */
use_char ( '\?' );  /* Compliant */
use_char ( '\\' );  /* Compliant */
use_char ( '\t' );  /* Compliant */
use_char ( '\v' );  /* Compliant */
use_char ( '\f' );  /* Compliant */
use_char ( '\a' );  /* Compliant */
use_char ( '\b' );  /* Compliant */
use_char ( '\n' );  /* Compliant */
use_char ( '\r' );  /* Compliant */
use_char ( '\0' );  /* Compliant */

```

---
