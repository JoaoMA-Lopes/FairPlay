# Deploy Instructions for IndieLens Server

## Quick Deploy (Frontend + Backend)

```bash
cd ~/indielens && \
git pull && \
cd web/ui && \
npm run build && \
sudo cp -r dist/* /var/www/indielens/ && \
cd ../server && \
pm2 restart indielens-api && \
echo "✅ Deploy complete!"
```

## Step-by-Step Deploy

### 1. Update Frontend (React UI)

```bash
# Navigate to project root
cd ~/indielens

# Pull latest changes
git pull

# Build the frontend
cd web/ui
npm run build

# Copy built files to web server
sudo cp -r dist/* /var/www/indielens/

# Restart nginx (if needed)
sudo systemctl restart nginx
```

### 2. Update Backend (Node.js API)

```bash
# Navigate to server directory
cd ~/indielens/web/server

# Pull latest changes (if not done above)
git pull

# Restart the API server
pm2 restart indielens-api

# Check status
pm2 status

# View logs (if needed)
pm2 logs indielens-api --lines 50
```

## Deploy Only Frontend

```bash
cd ~/indielens && \
git pull && \
cd web/ui && \
npm run build && \
sudo cp -r dist/* /var/www/indielens/ && \
echo "✅ Frontend deployed!"
```

## Deploy Only Backend

```bash
cd ~/indielens && \
git pull && \
cd web/server && \
pm2 restart indielens-api && \
echo "✅ Backend deployed!"
```

## Verify Deployment

### Check Frontend
- Visit your website URL
- Hard refresh (Ctrl+F5 or Cmd+Shift+R) to clear cache

### Check Backend
```bash
# Check PM2 status
pm2 status

# Check API logs
pm2 logs indielens-api --lines 30

# Test API endpoint
curl http://localhost:5179/api/browse
```

## Troubleshooting

### If build fails:
```bash
cd web/ui
rm -rf node_modules dist
npm install
npm run build
```

### If PM2 restart fails:
```bash
# Check if process exists
pm2 list

# If not, start it
cd ~/indielens/web/server
pm2 start server.js --name indielens-api

# Or check logs for errors
pm2 logs indielens-api
```

### If nginx doesn't serve new files:
```bash
# Clear nginx cache
sudo systemctl reload nginx

# Or restart nginx
sudo systemctl restart nginx
```

## Environment Variables

If you need to update environment variables:

```bash
# Edit PM2 ecosystem or use --update-env
pm2 restart indielens-api --update-env

# Or set in .env file and restart
cd ~/indielens/web/server
pm2 restart indielens-api
```










