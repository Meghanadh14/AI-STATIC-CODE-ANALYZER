#!/usr/bin/env bash
set -euo pipefail
mkdir -p antlr/gen/cpp
antlr4 -Dlanguage=Python3 -visitor -o antlr/gen/cpp antlr/grammars/cpp/*.g4
echo "Generated Python target for C++ into antlr/gen/cpp"
