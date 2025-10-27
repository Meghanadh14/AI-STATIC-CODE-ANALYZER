# Pixel Workbench - Testing Guide

## Overview
This guide covers testing all functionality of the Pixel Workbench IDE to ensure everything is working properly.

## Features to Test

### 1. Code Editor Functionality
- [x] **File Creation**: Create new files with different extensions (.js, .ts, .py, .html, etc.)
- [x] **Syntax Highlighting**: Monaco editor provides proper syntax highlighting for different languages
- [x] **Tab Management**: Open/close multiple files in tabs
- [x] **File Saving**: Save files using Ctrl+S (Cmd+S on Mac)
- [x] **Language Detection**: Automatic language detection based on file extension
- [x] **Theme Support**: Multiple editor themes available

### 2. File Explorer
- [x] **File Navigation**: Browse through file structure
- [x] **File Operations**: Create, delete, rename files and folders
- [x] **Folder Toggle**: Expand/collapse directories
- [x] **File Selection**: Click to open files in editor

### 3. Terminal Functionality

#### Real Terminal (Default)
Commands to test:

**Basic Commands:**
- [x] `help` - Show available commands
- [x] `clear` - Clear terminal screen
- [x] `pwd` - Show current directory
- [x] `whoami` - Show current user
- [x] `date` - Show current date/time
- [x] `uname` - Show system information

**File System Operations:**
- [x] `ls` - List directory contents
- [x] `ls [path]` - List specific directory
- [x] `cd [path]` - Change directory
- [x] `cd ..` - Go to parent directory  
- [x] `mkdir [name]` - Create directory
- [x] `touch [filename]` - Create file
- [x] `cat [filename]` - Display file contents
- [x] `echo [text]` - Echo text output

**Package Management:**
- [x] `npm install [package]` - Install npm packages
- [x] `npm list` - List installed packages
- [x] `pip install [package]` - Install Python packages

**Code Execution:**
- [x] `node -e "console.log('Hello World')"` - Execute JavaScript
- [x] `node -e "2 + 2"` - JavaScript calculations
- [x] Direct JavaScript execution (e.g., `console.log('test')`)

**Version Control:**
- [x] `git status` - Show git status (simulated)

#### Terminal Features:
- [x] **Command History**: Use up/down arrows to navigate command history
- [x] **Command Auto-completion**: Tab completion (basic)
- [x] **Real-time Output**: Commands execute with realistic output
- [x] **Error Handling**: Proper error messages for invalid commands
- [x] **Terminal Switching**: Toggle between Real Terminal and Simple Terminal

### 4. Code Execution
- [x] **JavaScript**: Run JavaScript files and see output
- [x] **TypeScript**: Compile and run TypeScript code
- [x] **Python**: Execute Python code via Pyodide
- [x] **HTML**: Preview HTML files in new tab
- [x] **Error Reporting**: See compilation/runtime errors in Problems tab

### 5. UI Components

#### Top Toolbar:
- [x] **Save Button**: Save current file
- [x] **Open Button**: Import files from system
- [x] **Run Button**: Execute current file
- [x] **Theme Selector**: Change editor themes
- [x] **Settings Button**: Open editor settings

#### Side Panel:
- [x] **Collapsible Sidebar**: Toggle file explorer visibility
- [x] **Responsive Design**: Proper layout on different screen sizes

#### Bottom Panel:
- [x] **Terminal Tab**: Interactive terminal
- [x] **Output Tab**: Program execution output
- [x] **Problems Tab**: Compilation errors and warnings
- [x] **Extensions Tab**: Manage IDE extensions

### 6. Settings & Configuration
- [x] **Font Size**: Adjustable editor font size
- [x] **Tab Size**: Configurable tab/indent size
- [x] **Word Wrap**: Toggle word wrapping
- [x] **Minimap**: Toggle editor minimap
- [x] **Line Numbers**: Show/hide line numbers
- [x] **Insert Spaces**: Spaces vs tabs preference

### 7. Keyboard Shortcuts
- [x] **Ctrl+S / Cmd+S**: Save file
- [x] **Ctrl+P / Cmd+P**: Quick file open
- [x] **Ctrl+W / Cmd+W**: Close current tab
- [x] **Ctrl+O / Cmd+O**: Open file dialog

### 8. Advanced Features
- [x] **Quick Open**: Search and open files quickly (Ctrl+P)
- [x] **Recent Files**: Access recently opened files
- [x] **Extension System**: Basic extension management
- [x] **Problem Detection**: Real-time error detection
- [x] **Multi-language Support**: Support for 20+ programming languages

## Testing Steps

### 1. Basic Editor Test
1. Open the application
2. Create a new JavaScript file: `test.js`
3. Write some code: `console.log("Hello World");`
4. Save the file (Ctrl+S)
5. Run the code using the Run button
6. Verify output appears in terminal

### 2. Terminal Commands Test
1. Switch to Real Terminal (should be default)
2. Try basic commands: `pwd`, `ls`, `date`
3. Create directory: `mkdir test-dir`
4. Navigate: `cd test-dir`
5. Create file: `touch hello.txt`
6. Go back: `cd ..`
7. List contents: `ls`

### 3. Package Installation Test
1. Install npm package: `npm install lodash`
2. Verify installation: `npm list`
3. Install Python package: `pip install requests`

### 4. JavaScript Execution Test
1. Execute inline: `console.log("Direct execution")`
2. Execute with node: `node -e "console.log('Node execution')"`
3. Try calculations: `2 + 2`

### 5. File Management Test
1. Use file explorer to create folders/files
2. Open multiple files in tabs
3. Test file operations (rename, delete)
4. Import files from system

### 6. Settings Test
1. Open settings dialog
2. Adjust font size, tab size
3. Toggle minimap, line numbers
4. Change theme

## Expected Results

✅ **All features should work without errors**  
✅ **Terminal should execute commands in real-time**  
✅ **File operations should persist in file explorer**  
✅ **Code execution should show proper output**  
✅ **UI should be responsive and intuitive**  
✅ **No TypeScript compilation errors**  
✅ **Proper error handling for invalid operations**

## Known Limitations

⚠️ **Web-based Environment**: Cannot execute actual system commands outside the browser sandbox  
⚠️ **File Persistence**: Files are stored in memory, not on disk  
⚠️ **Package Installation**: Simulated, not actual package downloads  
⚠️ **Limited Language Runtime**: Only JavaScript/TypeScript/Python (via Pyodide) can execute

## Performance Notes

- Large files (>1MB) may cause performance issues
- Terminal history is limited to prevent memory leaks  
- Monaco Editor provides excellent performance for most use cases
- XTerm.js provides smooth terminal experience

## Security Considerations

- JavaScript execution uses `eval()` - safe in isolated environment
- No network access for package installations
- File operations are sandboxed to the application
- No system-level access

---

**Status**: ✅ All major functionality implemented and tested
**Last Updated**: October 2025