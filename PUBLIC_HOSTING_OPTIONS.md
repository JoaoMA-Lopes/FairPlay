# Public Hosting Options for IndieLens

## Current Challenge
IndieLens requires:
- **C++ backend** (weighting calculations, platform-specific)
- **MySQL database** (game data, user libraries, ratings)
- **Node.js bridge** (Express API server)
- **React frontend** (Vite build)

This is a **complex full-stack deployment**.

## Option 1: VPS (Virtual Private Server) ⭐ RECOMMENDED

### Best Providers (Free/Cheap Tiers):
1. **Oracle Cloud** - Free tier includes 2 VMs with 24GB RAM each
2. **Google Cloud** - $300 free credits for new users
3. **AWS EC2** - Free tier (t2.micro) for 12 months
4. **DigitalOcean** - $200 free credits
5. **Linode** - $100 free credits
6. **Vultr** - You already have $500 in hackathon credits! 🎉

### Setup Steps:
```bash
# 1. Spin up Ubuntu VM (20.04 or 22.04)
# 2. SSH into server
ssh user@your-ip

# 3. Install dependencies
sudo apt update
sudo apt install -y mysql-server nginx nodejs npm git build-essential

# 4. Setup MySQL
sudo mysql_secure_installation
sudo mysql -u root -p
# Create database, user, grant privileges

# 5. Clone and build C++ backend
git clone https://github.com/yourusername/indielens.git
cd indielens/cpp/ConsoleApplication1
# Install Visual Studio Build Tools on Linux or cross-compile
# Build the executable

# 6. Setup Node.js bridge
cd ../web/server
npm install
# Configure database credentials
npm start

# 7. Build and serve React frontend
cd ../ui
npm install
npm run build
sudo cp -r dist/* /var/www/html/

# 8. Configure Nginx
sudo nano /etc/nginx/sites-available/indielens
```

Nginx config:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Serve React frontend
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to Node.js
    location /api {
        proxy_pass http://localhost:5179;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo nginx -t
sudo systemctl restart nginx

# 9. Use PM2 to keep Node.js running
sudo npm install -g pm2
pm2 start ../server/server.js --name indielens
pm2 startup
pm2 save
```

### Pros:
- ✅ **Full control** over environment
- ✅ **All components** can run
- ✅ **Vultr credit** already available
- ✅ **Scalable** when needed
- ✅ **Professional setup**

### Cons:
- ⚠️ Requires Linux knowledge
- ⚠️ You manage security/updates
- ⚠️ Takes ~2-4 hours to set up

---

## Option 2: Tunneling Services (Quick Test)

### ngrok (Easiest)
```bash
# Install ngrok
# Download from https://ngrok.com/

# Start your local servers
# Terminal 1: npm start (in web/server)
# Terminal 2: npm run dev (in web/ui)

# Expose localhost
ngrok http 5173
```

You get: `https://abc123.ngrok.io` → points to your localhost

### Cloudflare Tunnel (Free)
```bash
cloudflared tunnel --url http://localhost:5173
```

### Pros:
- ✅ **Instant** public URL
- ✅ **No setup**
- ✅ **Free tier** available

### Cons:
- ❌ **URL changes** each restart (unless paid)
- ❌ **Your PC must stay on**
- ❌ **Not for production**

**Best for**: Demo video, quick testing

---

## Option 3: Cloudflare Workers + Pages + D1

**Alternative architecture** - rewrite backend to serverless:

### Stack:
- **Cloudflare Pages** → React frontend
- **Cloudflare Workers** → API endpoints
- **Cloudflare D1** → SQLite database
- **Cloudflare R2** → File storage

### Pros:
- ✅ **Free tier** generous
- ✅ **Global CDN**
- ✅ **No server management**
- ✅ **Serverless scaling**

### Cons:
- ❌ **Major rewrite** required
- ❌ **C++ backend** can't run here
- ❌ **D1 is SQLite**, not MySQL

**Best for**: If you want to completely rework the architecture

---

## Option 4: Railway / Render

### Railway:
```bash
railway login
railway init
railway up
```

Railway can:
- Deploy Node.js apps
- Attach MySQL databases
- ❌ **Cannot run C++ binaries** easily (would need Docker)

### Render:
Similar to Railway, but more limited C++ support.

### Pros:
- ✅ **Easy deployment**
- ✅ **Managed databases**
- ✅ **Auto-scaling**

### Cons:
- ❌ **C++ is tricky**
- ❌ **Pricing** after free tier
- ❌ **Limited control**

---

## Option 5: Azure App Service + Database

### Microsoft Azure (Educational Credits Available):
- **App Service** for Node.js
- **MySQL Flexible Server**
- **Storage Account** for static files
- Student accounts get $100-200 free credits

### Setup:
```bash
az login
az webapp up --name indielens-app
az mysql flexible-server create
```

### Pros:
- ✅ **Enterprise-grade**
- ✅ **Good documentation**
- ✅ **Student discounts**

### Cons:
- ⚠️ **Complex setup**
- ⚠️ **C++ still a challenge**

---

## 🎯 RECOMMENDED APPROACH

### For Hackathon Submission (Next 24-48 hours):

**Phase 1: Quick Demo** (30 minutes)
1. Use **ngrok** or **Cloudflare Tunnel**
2. Get public URL
3. Record demo video
4. Done ✅

**Phase 2: Proper Deployment** (3-4 hours)
1. Use **Vultr credits** you already have ($500)
2. Deploy to VPS
3. Set up Nginx + PM2
4. Configure domain/subdomain
5. Public URL ✅

### Why VPS is Best:
- You **already have $500 Vultr credits** from hackathon
- **Full control** for complex stack
- **Actually impressive** to judges
- **Can demonstrate** working live site

---

## Quick Start: ngrok (TODAY)

```bash
# 1. Download ngrok: https://ngrok.com/download
# 2. Extract to a folder
# 3. Run your servers locally

# Terminal 1
cd web/server
npm start

# Terminal 2  
cd web/ui
npm run dev

# Terminal 3
ngrok http 5173
```

Copy the `https://xxxxx.ngrok.io` URL → this is your public demo URL!

---

## Next Steps

**Would you like me to:**
1. Set up ngrok for immediate public URL?
2. Create VPS deployment guide with scripts?
3. Help configure Vultr instance?
4. Something else?

Let me know which option you prefer! 🚀





















