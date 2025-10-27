#!/usr/bin/env bash
set -euo pipefail
mkdir -p antlr/gen/c
antlr4 -Dlanguage=Python3 -visitor -o antlr/gen/c antlr/grammars/c/*.g4
echo "Generated Python target for C into antlr/gen/c"
