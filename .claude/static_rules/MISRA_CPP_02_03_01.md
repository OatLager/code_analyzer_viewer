# MISRA_CPP_02_03_01

**Rationale:**
Trigraph란 '??' 다음에 특정 문자열이 나오는 형태이다. 이 문자를 사용하면 '??'를 사용하려고 했을 때와 혼동을 유발한다.

**Exception:**

**예시:**
[140] trigraph 사용 금지 ( ??= , ??( , ??< , ??/ , ??) , ??> , ??' , ??! , ??- )

```cpp
// Bad
use_char_ptr ( "??(" );
use_char_ptr ( "??)" );
use_char_ptr ( "??<" );
use_char_ptr ( "??>" );
use_char_ptr ( "??!" );
use_char_ptr ( "??'" );
use_char_ptr ( "??-" );
use_char_ptr ( "??=" );
use_char_ptr ( "??/??/" );

// Good
/* trigraph shall not be used. */

```

---
