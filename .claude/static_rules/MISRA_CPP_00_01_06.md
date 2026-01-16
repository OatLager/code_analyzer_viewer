# MISRA_CPP_00_01_06

**Rationale:**
변수에 값이 할당되고 이후에 한 번도 사용이 안 된 경우를 DU dataflow anomaly라고 한다. DU dataflow anomaly는 비효율적일 뿐만 아니라 문제가 될 수 있다.

특히, 반복문 마지막에서 할당 후에 루프가 종료된 경우 사용하지 않은 것이므로 위배라 할 수 있다.

**Exception:**
Loop control variable ( Section 6.6.5 확인 )은 이 규칙에서 제외한다.

**예시:**
[300] 기록한 변수(필드)를 읽었는지 검사

```cpp
// Bad
/* variable must write before read*/
void fcn_bad_1()
{
	int var1;
	int var2;

	var1 = 10;
	var2 = 20;	/*non-compliant*/

	printf("%d",var1);
}
void fcn_bad_2()
{
	int j;
	j = 2;
	for( int i = 1; i < 10; i++)
	{
		arr[i] = arr[j];
		j++;  /*non-compliant - the value assigned to j
		        on the final loop is never used. */

	}

}

// Good
/* Data flow analysis */
void fcn_good_1()
{
	int var1;
	int var2;

	var1 = 10;	/* compliant */

	printf("%d",var1);
}
void fcn_good_2()
{
	int j;
	j = 2;
	for( int i = 1; i < 10; i++)
	{
		j++;   /* compliant*/
		arr[i] = arr[j];

	}

}

```

---
