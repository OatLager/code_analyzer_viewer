# MISRA_CPP_07_03_06

**Rationale:**
using-directive, using-declaration을 헤더 파일에서 사용하면 헤더 파일의 include 순서에 따라 동작이 달라질 수 있습니다. 따라서 헤더 파일에서는 사용하면 안 됩니다.

**Exception:**

**예시:**
[569] using-directive, using-declaration은 헤더 파일에서 사용하면 안 됨

```cpp
// bad
// TP0569.h
namespace A{
	class T{

	};
}

using namespace A; 	/* Non-compliant */

using A::T; 		/* Non-compliant */

// TP0569.c

#include "TP0569.h"

// good
// TP0569.h
namespace A{
	class T{

	};
}
// TP0569.c

#include "TP0569.h"

```

---
