# Fix Nginx - Urgent

## Check what broke

```bash
# 1. Check if Node.js server is running
pm2 status

# 2. Check nginx error logs
sudo tail -20 /var/log/nginx/error.log

# 3. Test if API still works directly
curl http://localhost:5179/api/browse

# 4. Test if nginx proxy works
curl http://localhost/api/browse
```

## If everything broke, revert nginx config

The issue might be that we need to keep the rewrite but fix it differently, OR the server needs `/api` prefix.

## Option 1: Revert to original (with rewrite)

```bash
sudo nano /etc/nginx/sites-available/indielens
```

Change back to:
```nginx
location /api {
    rewrite ^/api(.*)$ $1 break;
    proxy_pass http://127.0.0.1:5179;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Then we need to change the server routes to NOT have `/api` prefix.

## Option 2: Keep new config, change server routes

Remove `/api` from server.js routes:
- Change `app.post('/api/raindrop/summarize'` to `app.post('/raindrop/summarize'`
- Change `app.post('/api/raindrop/recommendation'` to `app.post('/raindrop/recommendation'`
- Change `app.post('/api/vultr/explain-weight'` to `app.post('/vultr/explain-weight'`

But this will break other routes that DO need `/api`.

## Option 3: Use different location blocks

Have separate location blocks for different API paths.










