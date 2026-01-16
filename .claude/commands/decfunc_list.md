# Function List Generator

This command extracts all functions (both definitions and declarations) from a specified file and creates a function list JSON.

## Usage
```
/decfunc_list <file_path>
```

## Instructions

When this command is invoked with a file path:

1. **Read the specified file** using the Read tool
2. **Extract all functions** from the file:
   - **Definitions**: Functions with implementation body `{...}`
   - **Declarations**: Functions ending with `;`, `= 0`, `= default`, `= delete`
3. **Create output directory**: `<source_dir>/description/<filename>_<extension>/func/`
4. **Create JSON file**: `<filename>_<extension>_함수리스트.json`

## Function Categories

| Category | Description | Has Body | JSON Analysis |
|----------|-------------|----------|---------------|
| `function(definition)` | Function with implementation | Yes `{ }` | Yes |
| `function(declaration)` | Function signature only | No `;` | No |
| `constructor(definition)` | Constructor with implementation | Yes `{ }` | Yes |
| `constructor(declaration)` | Constructor signature only | No `;` | No |
| `destructor(definition)` | Destructor with implementation | Yes `{ }` | Yes |
| `destructor(declaration)` | Destructor signature only | No `;` | No |

## JSON File Format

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
            "input": "int instance",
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
            "name": "start",
            "line": 75,
            "category": "function(definition)",
            "access_level": "public",
            "type": "int",
            "input": "int argc, char *argv[]",
            "json_file": "start.json"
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

## JSON File Naming Rules

- **Constructor**: `ctor_ClassName.json`
- **Destructor**: `dtor_ClassName.json`
- **Other functions**: `functionName.json`
- **Declarations**: `null` (no JSON file created)

## Function Detection

### Definitions (정의) - Gets `json_file`:
```cpp
ReturnType ClassName::functionName(params) { ... }  // method definition
ReturnType functionName(params) { ... }              // global function definition
ClassName::ClassName(params) { ... }                 // constructor definition
ClassName::~ClassName() { ... }                      // destructor definition
inline void foo() { return; }                        // inline definition in header
```

### Declarations (선언) - `json_file: null`:
```cpp
ReturnType functionName(params);                     // declaration
virtual void foo() = 0;                              // pure virtual
ClassName() = default;                               // defaulted
~ClassName() = delete;                               // deleted
void bar() override;                                 // override declaration
```

## Example

**Input:** `/decfunc_list src/modules/manual_control/ManualControl.hpp`

**Output:**
```
Extracted function list from ManualControl.hpp:
- Total: 25 functions
- Definitions: 5 (inline implementations)
- Declarations: 20 (to be implemented in .cpp)
- Saved to: src/modules/manual_control/description/ManualControl_hpp/func/ManualControl_hpp_함수리스트.json
```

**Content of ManualControl_hpp_함수리스트.json:**
```json
{
    "file_name": "src/modules/manual_control/ManualControl.hpp",
    "class_name": "ManualControl",
    "total_functions": 25,
    "definitions": 5,
    "declarations": 20,
    "functions": [
        {
            "name": "ManualControl",
            "line": 52,
            "category": "constructor(declaration)",
            "access_level": "public",
            "type": "",
            "input": "",
            "json_file": null
        },
        {
            "name": "~ManualControl",
            "line": 53,
            "category": "destructor(definition)",
            "access_level": "public",
            "type": "",
            "input": "",
            "json_file": "dtor_ManualControl.json"
        },
        {
            "name": "print_status",
            "line": 55,
            "category": "function(declaration)",
            "access_level": "public",
            "type": "int",
            "input": "",
            "json_file": null
        },
        {
            "name": "Run",
            "line": 60,
            "category": "function(declaration)",
            "access_level": "private",
            "type": "void",
            "input": "",
            "json_file": null
        }
    ]
}
```

## Notes

- This command only creates the function list JSON
- Use `/decfunc <file_path> -file` to also generate detailed JSON for each definition
- Declarations are included in the list but do NOT get individual JSON files
- Use this for quick overview of a file's function structure
