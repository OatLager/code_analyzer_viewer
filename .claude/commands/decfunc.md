# Function & Variable Declaration Analyzer

This command analyzes functions and/or variables in the codebase and outputs detailed information in JSON format.

## Usage
```
/decfunc <function_name>
/decfunc <file_path> -file
/decfunc <file_path> -var
/decfunc <file_path> -file -var
```

## Options

- **No option**: Analyze a single function by name
- **-file**: Analyze ALL functions in the specified file (creates function list + detailed analysis for definitions only)
- **-var**: Analyze ALL variables **declared in this file** (saves to `var/` folder)
- **-file -var**: Analyze BOTH functions AND variables in the specified file

## Key Concepts

### Function Categories

1. **Definition (정의)**: Function with implementation body `{ ... }`
   - Gets detailed analysis → saves as `함수명.json`
   - Example: `void foo() { return; }`

2. **Declaration (선언)**: Function signature only, ends with `;`
   - Listed in function list only, NO detailed JSON
   - Example: `void foo();`

### Variable Scope

Variables are analyzed **only from the file where they are declared**:

- **Header files (.h/.hpp)**: Class member variables, static constants
- **Source files (.cpp)**: Local variables (in functions), file-scope static variables
- **DO NOT mix**: `.cpp` file analysis should NOT include `.hpp` member variables

## Instructions

### Mode 1: Single Function (default)

When this command is invoked with a function name:

1. **Search for the function** in the codebase using Grep and Glob tools
2. **Read the file** containing the function definition
3. **Analyze the function** and extract the following information:
   - file_name: The path to the file containing the function
   - code_line: The line number where the function is defined
   - access_level: `private`, `public`, `protected`, or `invalid` (for non-class functions)
   - specifiers: Special qualifiers like `const`, `static`, `virtual`, `pure virtual`, `override`, `inline`, `constexpr`, etc.
   - field_type: The parent scope with type annotations in parentheses (e.g., "(namespace)px4::(class)Commander" or "global")
   - category: One of:
     - `function(definition)`: Function with implementation
     - `function(declaration)`: Function declaration only
     - `constructor(definition)`: Constructor with implementation
     - `constructor(declaration)`: Constructor declaration only
     - `destructor(definition)`: Destructor with implementation
     - `destructor(declaration)`: Destructor declaration only
   - type: Return type exactly as written in source code (preserve original formatting and qualifiers)
   - name: The function name
   - input: Function parameters exactly as written in source code (preserve original formatting, qualifiers, and default values)
   - summary: A brief description of what the function does (in Korean)
   - flow_description: A hierarchical list describing the function's logic flow with numbered steps (1., 1.1., 1.1.1., etc.) (in Korean)
   - function_callers: List of functions that call this function (if determinable from the codebase)

4. **Save the result** as a JSON file with the following structure:

**File path format:**
- Given function in file: `src/modules/mavlink/mavlink_main.cpp`
- Function name: `get_buffer`
- Save to: `src/modules/mavlink/description/mavlink_main_cpp/func/get_buffer.json`

**Path construction:**
1. Take the directory path of the source file (e.g., `src/modules/mavlink/`)
2. Append `description/`
3. Append the source filename with extension, replacing `.` with `_` (e.g., `mavlink_main_cpp/`)
   - `mavlink_main.cpp` → `mavlink_main_cpp/`
   - `mavlink_main.h` → `mavlink_main_h/`
   - `Commander.hpp` → `Commander_hpp/`
4. Append `func/`
5. Use the function name as the JSON filename with prefix rules:
   - **Constructor**: `ctor_ClassName.json` (e.g., `ctor_EventBuffer.json`)
   - **Destructor**: `dtor_ClassName.json` (e.g., `dtor_EventBuffer.json`)
   - **Other functions**: `functionName.json` (e.g., `get_buffer.json`)

**JSON format:**

```json
{
    "file_name": "src/modules/commander/Commander.cpp",
    "code_line": "125",
    "access_level": "public",
    "specifiers": "virtual override",
    "field_type": "(namespace)px4::(class)Commander",
    "category": "function(definition)",
    "type": "void",
    "name": "run",
    "input": "",
    "summary": "함수의 기능 요약 (한글)",
    "flow_description": [
        "1. 첫 번째 주요 동작",
        "  1.1. 세부 동작",
        "    1.1.1. 더 상세한 동작",
        "2. 두 번째 주요 동작",
        "..."
    ],
    "function_callers": ["WorkQueue::Run", "main"]
}
```
**Saved to:** `src/modules/commander/description/Commander_cpp/func/run.json`

## Analysis Guidelines

- For **access_level**: Determine from class context (default to "invalid" for global functions)
- For **specifiers**: List all applicable specifiers separated by spaces
- For **field_type**: Include full scope hierarchy with type annotations in parentheses
  - Format: `(type)name::(type)name::...`
  - Types: namespace, class, struct, union, enum
  - Example: `(namespace)px4::(class)Commander` or `(namespace)std::(namespace)chrono::(class)duration`
  - For global scope, use: `global`
- For **type**: Copy the return type exactly as it appears in the source code, including all qualifiers (const, static, etc.)
- For **input**: Copy the parameter list exactly as it appears in the source code, including types, names, qualifiers, and default values
- For **summary**: Write a concise description of the function's purpose in Korean
- For **flow_description**: Provide a detailed, hierarchical breakdown of the function's logic in Korean
- For **function_callers**: Search the codebase for calls to this function using Grep

## Steps to Execute

1. Use Grep to search for the function name across the codebase
2. Identify the correct file and location
3. Read the file to get context
4. Analyze the function signature and implementation
5. Search for callers using Grep
6. Format all information as JSON
7. Construct the output file path:
   - Extract directory path from source file
   - Append `description/<source_filename_with_ext_as_underscore>/func/`
   - Example: `mavlink_main.cpp` → `description/mavlink_main_cpp/func/`
   - Determine JSON filename:
     - Constructor `ClassName::ClassName()` → `ctor_ClassName.json`
     - Destructor `ClassName::~ClassName()` → `dtor_ClassName.json`
     - Other functions → `<function_name>.json`
8. Check if the JSON file already exists at the target path
9. Create the directory structure if it doesn't exist (using mkdir -p or Bash tool)
10. Save the JSON result to the constructed file path (using Write tool)
    - If file exists: Update/overwrite with new analysis
    - If file doesn't exist: Create new file
11. Confirm to the user with a message like: "Function analysis saved to: `<full_path>`"

## Important Notes

- If multiple functions with the same name exist, analyze all of them or ask the user which one to analyze
- For template functions, include template parameters in the analysis
- For overloaded functions, specify which overload is being analyzed
- Ensure the JSON output is valid and properly formatted
- Always create the directory structure (`description/<filename_ext>/func/`) before saving the JSON file, where extension `.` is replaced with `_`
- After saving, display the complete file path to confirm the save location
- If a JSON file already exists at the target path, update/overwrite it with the new analysis
- Constructor/destructor use `ctor_`/`dtor_` prefix to avoid filesystem issues with `~` character

### Mode 2: File Mode (-file option)

When this command is invoked with `-file` option:

```
/decfunc <file_path> -file
```

**Steps to Execute:**

1. **Find the file** using Glob if partial path given (e.g., `mavlink_events.cpp` → search for full path)
2. **Read the entire file**
3. **Extract ALL functions** (both definitions AND declarations)
   - **Definition**: has implementation body `{...}` → detailed analysis
   - **Declaration**: ends with `;` or `= 0` or `= default` or `= delete` → list only
4. **Create function list JSON**: `<filename>_<ext>_함수리스트.json`
   - Contains ALL functions with category distinguishing definition vs declaration
5. **For each DEFINITION function only:**
   - Analyze and extract all fields (same as single function mode)
   - Determine JSON filename (with `ctor_`/`dtor_` prefix for constructor/destructor)
   - Save/update JSON file
6. **Report summary** at the end:
   - Total definitions analyzed (with JSON files created)
   - Total declarations listed (no JSON files)

**Function List JSON format:**

Save to: `src/modules/mavlink/description/mavlink_main_cpp/func/mavlink_main_cpp_함수리스트.json`

```json
{
    "file_name": "src/modules/mavlink/mavlink_main.cpp",
    "class_name": "Mavlink",
    "total_functions": 25,
    "definitions": 20,
    "declarations": 5,
    "functions": [
        {
            "name": "Mavlink",
            "line": 44,
            "category": "constructor(definition)",
            "access_level": "public",
            "type": "",
            "input": "",
            "json_file": "ctor_Mavlink.json"
        },
        {
            "name": "~Mavlink",
            "line": 60,
            "category": "destructor(definition)",
            "access_level": "public",
            "type": "",
            "input": "",
            "json_file": "dtor_Mavlink.json"
        },
        {
            "name": "get_buffer",
            "line": 123,
            "category": "function(definition)",
            "access_level": "private",
            "type": "const mavlink_message_t*",
            "input": "uint8_t sysid, uint8_t compid",
            "json_file": "get_buffer.json"
        },
        {
            "name": "send_message",
            "line": 85,
            "category": "function(declaration)",
            "access_level": "public",
            "type": "void",
            "input": "const mavlink_message_t* msg",
            "json_file": null
        }
    ]
}
```

**Key points:**
- `json_file`: filename for definitions, `null` for declarations
- Only functions with `(definition)` category get detailed JSON analysis

**Example:**

```
/decfunc src/modules/mavlink/mavlink_events.cpp -file
```

Output:
```
Analyzed mavlink_events.cpp:
- Function list saved to: mavlink_events_cpp_함수리스트.json
- Definitions: 13 (detailed JSON created)
  - ctor_EventBuffer.json
  - dtor_EventBuffer.json
  - init.json
  ...
- Declarations: 2 (listed only, no JSON)
  - handle_event
  - process_queue
```

### Mode 3: Variable Mode (-var option)

When this command is invoked with `-var` option:

```
/decfunc <file_path> -var
```

**IMPORTANT: Analyze ONLY variables declared in THIS specific file!**

**For Header files (.h/.hpp):**
- Class/struct member variables
- Static class constants
- Global constants/variables in this header

**For Source files (.cpp):**
- Local variables inside functions (with function scope noted)
- File-scope static variables
- **DO NOT include member variables from corresponding .hpp file!**

**Steps to Execute:**

1. **Find the file** using Glob if partial path given
2. **Read the entire file**
3. **Extract variables DECLARED IN THIS FILE ONLY**
   - For .hpp: member variables in class definitions
   - For .cpp: local variables in function bodies, file-scope variables
4. **Create a single JSON file**: `<filename>_<ext>_변수리스트.json`
5. **Report summary** at the end

**Variable JSON format:**

Save to: `src/modules/mavlink/description/mavlink_main_cpp/var/mavlink_main_cpp_변수리스트.json`

```json
{
    "file_name": "src/modules/mavlink/mavlink_main.cpp",
    "description": "mavlink_main.cpp 파일에 선언된 변수 목록",
    "total_variables": 5,
    "variables": [
        {
            "name": "instance_count",
            "code_line": "45",
            "type": "static int",
            "access_level": "invalid",
            "specifiers": "static",
            "field_type": "global",
            "scope": "file",
            "initial_value": "0",
            "summary": "Mavlink 인스턴스 카운터"
        },
        {
            "name": "buffer",
            "code_line": "123",
            "type": "uint8_t*",
            "access_level": "invalid",
            "specifiers": "",
            "field_type": "(class)Mavlink::(func)send_message",
            "scope": "local",
            "initial_value": "nullptr",
            "summary": "메시지 전송용 임시 버퍼"
        }
    ]
}
```

**Variable scope types:**
- `member`: Class member variable (for .hpp files)
- `local`: Local variable inside a function (for .cpp files)
- `file`: File-scope variable (static or global in .cpp)
- `parameter`: Function parameter (usually excluded)

**For .hpp files (member variables):**

```json
{
    "file_name": "src/modules/manual_control/ManualControl.hpp",
    "class_name": "ManualControl",
    "description": "ManualControl.hpp 클래스 멤버 변수 목록",
    "total_variables": 25,
    "variables": [
        {
            "name": "_selector",
            "code_line": "115",
            "type": "ManualControlSelector",
            "access_level": "private",
            "specifiers": "",
            "field_type": "(class)ManualControl",
            "scope": "member",
            "initial_value": "",
            "summary": "입력 소스 선택기"
        }
    ]
}
```

**Example:**

```
/decfunc src/modules/manual_control/ManualControl.cpp -var
```

Output:
```
Analyzed ManualControl.cpp variables:
- File-scope variables: 0
- Local variables: 15
- Saved to: ManualControl_cpp_변수리스트.json

Note: Class member variables are in ManualControl.hpp, not this file.
```

### Mode 4: Combined Mode (-file -var)

When both options are specified:

```
/decfunc <file_path> -file -var
```

This analyzes BOTH:
1. All functions (definitions + declarations) → function list JSON + detailed JSONs for definitions
2. All variables **in this file only** → variable list JSON

**Example:**

```
/decfunc src/modules/mavlink/mavlink_main.hpp -file -var
```

Output:
```
Analyzed mavlink_main.hpp:
- Functions: 25 total
  - Definitions: 5 (detailed JSON created)
  - Declarations: 20 (listed only)
  - List saved to: mavlink_main_hpp_함수리스트.json
- Variables: 18 (member variables)
  - Saved to: mavlink_main_hpp_변수리스트.json
```

## Summary

| File Type | Functions | Variables |
|-----------|-----------|-----------|
| .hpp/.h | Mostly declarations (선언) | Class member variables |
| .cpp | Mostly definitions (정의) | Local + file-scope variables |

- **Definitions** get detailed `함수명.json` analysis
- **Declarations** are listed in `함수리스트.json` only
- **Variables** are analyzed only from the file where they appear
