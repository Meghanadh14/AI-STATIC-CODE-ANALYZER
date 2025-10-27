# Route 1 — ANTLR4 → Python target (Java / C / C++)

This scaffold gives you **end-to-end, VS Code–friendly** steps to parse **Java, C, and C++**
using **ANTLR4**, generate **parse trees**, and emit a **normalized AST (JSON)**.
It uses only **free tools** and is **macOS-friendly**.

> Pair this with your Python-subset (Lark) project for a 4-language Route 1.

## 0) Prereqs (once on macOS)
```bash
xcode-select --install
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install --cask temurin@17
brew install graphviz
brew install antlr      # or:  python3 -m pip install antlr4-tools
python3 -m pip install --upgrade pip antlr4-python3-runtime
```

## 1) Bring grammars
Put `.g4` files into `antlr/grammars/{java,c,cpp}/`:
- Java: JavaLexer.g4, JavaParser.g4
- C: C.g4
- C++: CPP14Lexer.g4, CPP14Parser.g4 (or variant)

## 2) Generate
```bash
bash scripts/gen_java.sh
bash scripts/gen_c.sh
bash scripts/gen_cpp.sh
# or bash scripts/gen_all.sh
```

## 3) Parse
```bash
python3 antlr/drivers/java_driver.py samples/java/Hello.java --json ui_out/java_ast.json --tree ui_out/java_tree.txt
python3 antlr/drivers/c_driver.py    samples/c/hello.c       --json ui_out/c_ast.json    --tree ui_out/c_tree.txt
python3 antlr/drivers/cpp_driver.py  samples/cpp/hello.cpp   --json ui_out/cpp_ast.json  --tree ui_out/cpp_tree.txt
```

## 4) VS Code
Use the provided `.vscode/tasks.json` and `.vscode/launch.json`.

## 5) Start rules & inspection
After generating, run:
```bash
python3 tools/list_rules.py java
python3 tools/list_rules.py c
python3 tools/list_rules.py cpp
```
Adjust the `START_RULE` in each driver if your grammar variant differs.

## 6) C/C++ preprocessing (optional)
```bash
clang -E -P samples/c/hello.c -o samples/c/hello.pp.c
python3 antlr/drivers/c_driver.py samples/c/hello.pp.c --json ui_out/c_ast.json
```
