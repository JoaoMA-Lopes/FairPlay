#!/bin/bash
# Script to update genre images on the server

echo "=== Checking project location ==="
if [ -d ~/indielens ]; then
    PROJECT_DIR=~/indielens
elif [ -d /root/indielens ]; then
    PROJECT_DIR=/root/indielens
else
    echo "Project directory not found. Searching..."
    PROJECT_DIR=$(find /root /home -name "indielens" -type d 2>/dev/null | head -1)
    if [ -z "$PROJECT_DIR" ]; then
        echo "ERROR: Could not find indielens directory"
        exit 1
    fi
fi

echo "Project directory: $PROJECT_DIR"
cd "$PROJECT_DIR"

echo ""
echo "=== Checking genre images directory ==="
if [ -d "$PROJECT_DIR/web/Genretitles" ]; then
    echo "Genre images directory exists"
    ls -lh "$PROJECT_DIR/web/Genretitles"/*.png | head -5
else
    echo "WARNING: Genre images directory not found at $PROJECT_DIR/web/Genretitles"
fi

echo ""
echo "=== Checking PM2 processes ==="
if command -v pm2 &> /dev/null; then
    pm2 list
    echo ""
    echo "To restart the server, run:"
    echo "  pm2 restart indielens-api"
    echo "  # OR"
    echo "  pm2 restart all"
else
    echo "PM2 not found. Server might be running differently."
fi

echo ""
echo "=== Next steps ==="
echo "1. Upload updated PNG files from your local machine:"
echo "   scp web/Genretitles/*.png root@161.35.133.125:$PROJECT_DIR/web/Genretitles/"
echo ""
echo "2. Restart the Node.js server:"
echo "   pm2 restart indielens-api"
echo ""
echo "3. Rebuild frontend (if needed):"
echo "   cd $PROJECT_DIR/web/ui"
echo "   npm run build"














