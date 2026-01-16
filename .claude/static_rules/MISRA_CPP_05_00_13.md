# MISRA_CPP_05_00_13

**Rationale:**
C 와는 다르게 C++ 은 bool 타입이 새로 추가되었다. 하지만 legacy 코드와의 호환성을 위해 조건문은 bool 타입 대신에 정수형 타입의 값을 0 과 비교하는 방식을 사용할 수도 있다. 조건문에 bool 타입을 사용하면 코드 읽기와 유지 보수가 수월해진다.

**Exception:**
조건식에 단일 값을 할당하는 식이 들어있는 경우는 이 규칙에서 검출하지 않는다.

**예시:**
[600] 조건문과 반복문 등에 사용된 조건들의 최종 결과타입은 bool 타입인지 검사


```cpp
// bad
void bad_case(int x, bool y, int * p){

	if( x ){ // not-compliant
		...
	}

	if( p ){ // not-compliant
		...
	}

	for(; p; p = (int*)(*p)){ // not-compliant
		...
	}
}

// good
void good_case(int x, bool y, int * p){

	if( y ){ 	// compliant
		...
	}

	if( x == 1){	// compliant
		...
	}

	while(p && (*p) == 0){ 	// compliant
		...
	}

	for(int i=0; i<10;i++){	// compliant
		...
	}
}

```

---
