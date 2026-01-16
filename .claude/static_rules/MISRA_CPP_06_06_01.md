# MISRA_CPP_06_06_01

**Rationale:**
goto를 분별 없이 사용한 프로그램은 이해하고 분석하기 어렵습니다. C++에서는 unspecified behaviour를 유발할 수 있습니다. 하지만 goto를 사용하지 않으면 flag를 사용해야 하는 제어 흐름이 있고 goto를 대체해서 사용한 flag가 오히려 더 명확하지 않을 수 있습니다.

그러므로 goto를 제한적으로 사용하여 개발자의 기대하는 결과를 얻을 수 있으면 허용합니다. 복잡한 제어 흐름을 유발하기 때문에 내부 block으로 도약하면 안 됩니다.

**Exception:**

**예시:**
[433] goto문이 참조하는 레이블은 같은 블록에서 선언되어야 함

```cpp
// Bad
void tp_433_bad(param){

	int32_t j=0;

   	goto L1;

   	for(J=0;j<10;j++){
	      L1:
			j;   /* Non-compliant */
	}
}

// Good
void tp_433_good(param){
	for(int32_t j=0; j<10 ; ++j){
		goto L1;
	}
	L1:
		f1();	/* Compliant */
}

```

---
