# Fix Nginx Configuration for API Routes

## Problem
Getting 404 errors on `/api/raindrop/summarize` and `/api/raindrop/recommendation`

## Solution

The nginx proxy_pass needs to include `/api` in the target URL.

## Check Current Nginx Config

```bash
sudo cat /etc/nginx/sites-available/indielens
```

## Fix Nginx Config

```bash
sudo nano /etc/nginx/sites-available/indielens
```

Make sure the `/api` location block looks like this:

```nginx
location /api {
    proxy_pass http://localhost:5179/api;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_cache_bypass $http_upgrade;
}
```

**Important**: The `proxy_pass` should be `http://localhost:5179/api` (with `/api` at the end), NOT `http://localhost:5179`.

## Test and Reload

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Verify

```bash
curl http://localhost/api/raindrop/summarize -X POST -H "Content-Type: application/json" -d '{"text":"test","maxLength":50}'
```

Should return JSON with `status: 'ok'`.










