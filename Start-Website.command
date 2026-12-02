#!/bin/bash
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
    python3 serve.py
else
    echo "Python 3 is required. Install it, or use VS Code Live Server on dist/index.html."
    read -r -p "Press Return to close. "
fi
