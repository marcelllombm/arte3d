#!/bin/bash
# Mantém o comando anterior funcionando e atualiza também JS e versões de cache.
set -euo pipefail
bash "$(dirname "$0")/build-assets.sh"
