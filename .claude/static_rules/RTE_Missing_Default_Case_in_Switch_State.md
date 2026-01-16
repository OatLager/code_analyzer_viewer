# RTE_Missing_Default_Case_in_Switch_State

**Rationale:**
default case가 없는 Switch 문에서는 복잡한 논리적 오류와 그로 인한 취약점이 발생할 수 있다.

이 결함은 변수의 가능한 모든 값이 주어진 프로세스에 의해 고려되지 않은 경우에 대한 소프트웨어의 공통적인 문제를 나타낸다.
이러한 문제 때문에 부족한 정보에 기반한 추가 결정이 이루어지고, 추가적인 결함이 발생할 수 있다.
이로 인해, 여러 가지 보안 문제가 발생할 수 있으며 시스템이 중대한 오류가 발생할 수 있다.

**Exception:**


**예시:**
Bad 코드에서 security_check 함수에서 오류가 발생했을 때 -1값을 반환하는 경우에 대해 제대로 동작하지 않는다. 공격자가 오류를 유발할 수 있는 데이터를 제공하는 경우 보안검사를 무시할 수 있다.

고려되지 않는 케이스에 대해 default label을 사용한다.

```cpp
// Bad

#define FAILED 0
#define PASSED 1
int result;
...
result = security_check(data);
switch (result) {
	case FAILED:
		printf("Security check failed!\n");
		exit(-1);
		//Break never reached because of exit()
		break;
	case PASSED:
		printf("Security check passed.\n");
		break;
}

// Good

#define FAILED 0
#define PASSED 1
int result;
...
result = security_check(data);
switch (result) {
	case FAILED:
		printf("Security check failed!\n");
		exit(-1);
		//Break never reached because of exit()
		break;
	case PASSED:
		printf("Security check passed.\n");
		break;
	default:
		printf("Unknown error (%d), exiting...\n",result);
		exit(-1);
}

```

---
