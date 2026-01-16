# MISRA_CPP_00_03_02

**Rationale:**
함수(표준 라이브러리 부분이거나, third party library 또는 사용자에 의해 정의된 함수)가 에러를 발생시키는 것을 확인할 수 있다. 전역 오류 플래그, 파라미터 오류 플래그, 특별한 반환 값 등으로 확인할 수 있다. 함수가 제공하는 어떤 메커니즘이 던 프로그램은 함수가 반환된 후 가능한 한 빨리 에러가 있는지를 검사해야 한다. 그러나, 에러 예방을 위한 방법으로는 함수 입력 값을 검사하는 것이 함수 호출이 완료된 이후에 에러를 검사하려고 하는 것보다 더욱 강력한 수단이다.

See also
Rule 19–3–1

**Exception:**
[274] 함수 setlocale, signal, malloc, calloc, fclose, fflush, fgetc, fgetpos, fgets, fprintf, fputc, fputs, fread, freopen, fscanf, fseek, fsetpos, ftell, fwrite, getc, getchar, printf, putc, putchar, puts, remove, rename, setvbuf, scanf, snprintf, sscanf, tmpfile, tmpnam, ungetc, vfprintf, vfscanf, vprintf, vscanf, fgets, fopen, gets, snprintf, sprintf, vsnprintf, vsprintf의 반환 값이 검증되었는지 검사 (함수 호출 인자로 사용된 경우 검증으로 간주)

**예시:**
```cpp
// Bad
void TP0274(void){
	/* ... */
	pvar = (char*)malloc(sizeof(char)*1024);

	use(pvar);	/* Not compliant */
}

// Good
void TP0274(void){
	/* ... */
	pvar = (char*)malloc(sizeof(char)*1024);

	if( pvar != NULL ){
		use(pvar);	/* Compliant */
	}
}

```

---
