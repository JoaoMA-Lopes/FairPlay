#!/bin/bash
# Commands to copy Genretitles directory to server

echo "=== 1. Check if Genretitles is in git ==="
cd /root/indielens
git ls-files | grep -i "genretitles\|Genretitles"

echo ""
echo "=== 2. Check if directory exists locally ==="
ls -la web/ | grep -i genre

echo ""
echo "=== 3. If it exists, check contents ==="
if [ -d "web/Genretitles" ]; then
    ls -la web/Genretitles/ | head -10
    echo "Directory exists! Files are there."
else
    echo "Directory does NOT exist. Need to copy from Windows or create it."
fi

echo ""
echo "=== 4. Check git status ==="
git status web/Genretitles 2>&1














