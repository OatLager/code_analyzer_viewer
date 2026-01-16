# MISRA_CPP_06_04_02

**Rationale:**
if 문에 하나 이상의 else if 문이 존재하면 반드시 else 절로 끝나야 합니다. simple if 문의 경우는 else 문이 없어도 됩니다. 방어적으로 프로그래밍하려면 마지막 else 절에서는 적절한 동작이 있거나 동작이 없으면 알맞은 주석이 있어야 합니다.

**Exception:**


**예시:**
[153] else if가 있는 else는 반드시 action을 명시해야 함

```cpp
// Bad
if ( u32a < 5U )
   {
       ....
   }
   else if ( u32a > 5U )
   {
       ....
   }
   else
   {
   }
   /* Not compliant */ /* No comment or action between {} above */

// Good
if ( u32a < 5U )
   {
       ....
   }
   else if ( u32a > 5U )
   {
       ....
   }
   else
   {
       /* no actions */
   }
   /* Compliant */

```

---
