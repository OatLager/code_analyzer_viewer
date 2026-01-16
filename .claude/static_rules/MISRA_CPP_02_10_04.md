# MISRA_CPP_02_10_04

**Rationale:**
class, union이나 enum의 이름을 다른 타입의 이름이나 목적으로 사용하면 개발자에게 혼란을 줄 수 있다.

같은 프로젝트 안의 class, union이나 enum의 이름은 중복 사용해서는 안 된다.

정의가 헤더 파일에 존재하고 헤더 파일을 여러 소스 파일에서 가져다 사용하는 경우는 예외이다.

**Exception:**

**예시:**
[10] tag 이름이 unique identifier인지 검사

```cpp
// Bad
struct st_tag { char var1; float var2; };

struct st_tag st_var = {0, 0};

void func(){
	typedef union st_tag { int  a; long  b; } uni_var;      /* non-compliant */
}

void  misra_5_4_bad(void) {
     struct st_tag { int var3; };       /* non-compliant - redefinition */

}

// Good
struct st_tag2 { char var1; float var2; };
struct st_tag2 st_var2 = {0, 0};
typedef union u_tag { int  a; long  b; } uni_var;  /* Compliant */

int  misra_5_4_good(void) {
     struct st_tag3 { int var3; };     /* Compliant */
}

```

---
