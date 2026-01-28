#!/bin/bash
# Run these commands on your server to debug the image loading issue

echo "=== 1. Check if Nginx config has /genre-images location ==="
sudo cat /etc/nginx/sites-available/indielens | grep -A 5 "location /genre-images"

echo ""
echo "=== 2. Check if files exist ==="
ls -la /root/indielens/web/Genretitles/INDIE_spacedgrey.png

echo ""
echo "=== 3. Check Nginx can access the files ==="
sudo ls -la /root/indielens/web/Genretitles/INDIE_spacedgrey.png

echo ""
echo "=== 4. Test Nginx config ==="
sudo nginx -t

echo ""
echo "=== 5. Restart Nginx ==="
sudo systemctl restart nginx

echo ""
echo "=== 6. Test if image is accessible via curl ==="
curl -I http://localhost/genre-images/INDIE_spacedgrey.png

echo ""
echo "=== 7. Check Nginx error log ==="
sudo tail -20 /var/log/nginx/error.log














