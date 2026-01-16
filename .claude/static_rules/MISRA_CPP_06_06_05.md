# MISRA_CPP_06_06_05

**Rationale:**
구조화된 프로그램을 만들려면 함수의 종료 지점 수를 제한해야 한다. IEC 61508[12]에서 모듈화를 위해 요구한다.

**Exception:**
function-try-block으로 구현되어 try block와 catch 핸들러에 각 종료 지점이 여러 개 있는 경우는 허용한다.

**예시:**
[84] 함수는 하나의 exit point 를 가져야 함

```cpp
// bad
void bad_1407 ( void )
{
   uint16_t bad_1407_x;

   bad_1407_b ( );

   bad_1407_x = get_uint16 ( );

   if ( bad_1407_x < 1u )
   {
      use_uint16 ( bad_1407_x );
      return;   /* two return's */
   }
   return;      /* two return's */
}

// good
void good_1407 ( void )
{
   uint16_t good_1407_x;

   good_1407_b ( );

   good_1407_x = get_uint16 ( );

   if ( good_1407_x < 1u )
   {
      use_uint16 ( good_1407_x );
   }
   return;  /* one return */
}

```

---
