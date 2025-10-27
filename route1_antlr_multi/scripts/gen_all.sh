#!/usr/bin/env bash
set -euo pipefail
bash scripts/gen_java.sh
bash scripts/gen_c.sh
bash scripts/gen_cpp.sh
