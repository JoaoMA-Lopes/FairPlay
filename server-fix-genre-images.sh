#!/bin/bash
# Commands to fix genre images on server

echo "=== 1. Check current directory structure ==="
cd /root/indielens
pwd
ls -la web/Genretitles/ | head -5

echo ""
echo "=== 2. Check server.js path resolution ==="
cd /root/indielens/web/server
node -e "const path = require('path'); console.log('Server dir:', __dirname); console.log('Genretitles path:', path.resolve(__dirname, '../Genretitles')); console.log('File exists:', require('fs').existsSync(path.resolve(__dirname, '../Genretitles/INDIE_spacedgrey.png')));"

echo ""
echo "=== 3. Check if files are actually there ==="
ls -la /root/indielens/web/Genretitles/INDIE_spacedgrey.png

echo ""
echo "=== 4. Test the exact path the server should use ==="
cd /root/indielens/web/server
node -e "const path = require('path'); const fs = require('fs'); const targetPath = path.resolve(__dirname, '../Genretitles/INDIE_spacedgrey.png'); console.log('Target:', targetPath); console.log('Exists:', fs.existsSync(targetPath)); if (fs.existsSync(targetPath)) { console.log('File size:', fs.statSync(targetPath).size, 'bytes'); }"














