# MISRA_CPP_06_04_06

**Rationale:**
마지막에 default-clause를 사용하여 방어적으로 프로그래밍해야 합니다. 또한 이 절에서는 적절한 행동이 있어야 하고 없는 경우에는 주석으로 이유를 명시해야 합니다.

**Exception:**
switch 문의 조건식이 enum 타입이고 모든 enum 타입을 case label에 명시했으면 default-clause는 필요하지 않습니다. 이 경우에도 default-clause를 쓰는 것은 방어적 프로그래밍이므로 괜찮습니다.

**예시:**
[90] switch문에 default절이 존재하는지 검사

```cpp
// Bad
   switch ( defaults )
   {
      case 3U:
      {
         use_uint16 ( defaults );
         break;
      }
      case 4U:
      {
         use_uint16 ( defaults );
         break;
      }
	  /* Non-compliant */ /* No default clause. */
   }

// Good
   switch ( defaults )
   {
      case 3U:
      {
         use_uint16 ( defaults );
         break;
      }
      case 4U:
      {
         use_uint16 ( defaults );
         break;
      }
      default:
      {
         use_uint16 ( defaults );
         break;
      }
	  /* Compliant */
   }

```

---
