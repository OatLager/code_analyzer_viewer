# MISRA_CPP_02_10_01

**Rationale:**
문자를 출력하는 폰트에 따라 다른 문자라도 같은 형태로 보일 수 있습니다. 이런 경우에 개발자는 식별자를 다른 식별자와 혼동할 수 있습니다.

검사 대상:

    1. 대소문자만 다른 경우,
    2. '_'문자의 유무,
    3. 'O' 와 '0',
    4. 'I' 와 '1',
    5. 'I' 와 'l'(el),
    6. 'l'(el) 과 '1',
    7. 'S' 와 '5',
    8. 'Z' 와 '2',
    9. 'n' 과 'h',
    10. 'B' 와 '8',
    11. 'rn' 과 'm'

**Exception:**

**예시:**
[160] 유사한 이름을 가지는 identifier 사이에서 혼동 가능한 문자(rn, m) 사용 검사

```cpp
// Bad
int	g_i_0;
int	g_i_O;		/* Non-compliant */

short	g_s_1;
short	g_s_l;	/* Non-compliant */

long	g_l_I;
long	g_l_l;	/* Non-compliant */

// Good
int	g_i_a;
int	g_i_b;		/* Compliant */

short	g_s_a;
short	g_s_b;	/* Compliant */

long	g_l_a;
long	g_l_b;	/* Compliant */

```

---
