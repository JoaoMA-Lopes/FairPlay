# Verificar Configuração do Nginx

Execute estes comandos:

```bash
# 1. Ver configuração atual do /api
sudo cat /etc/nginx/sites-available/indielens | grep -A 10 "location /api"

# 2. Se não aparecer nada ou estiver errado, editar:
sudo nano /etc/nginx/sites-available/indielens
```

**A configuração deve ter:**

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

**IMPORTANTE**: `proxy_pass` deve terminar com `/api`, não apenas `http://localhost:5179`

Depois:
```bash
sudo nginx -t
sudo systemctl reload nginx
```










