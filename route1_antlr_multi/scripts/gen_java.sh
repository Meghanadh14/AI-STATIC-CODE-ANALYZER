#!/usr/bin/env bash
set -euo pipefail
mkdir -p antlr/gen/java
antlr4 -Dlanguage=Python3 -visitor -o antlr/gen/java antlr/grammars/java/*.g4
echo "Generated Python target for Java into antlr/gen/java"
