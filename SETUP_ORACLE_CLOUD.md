# Deploy IndieLens to Oracle Cloud Free Tier

## Oracle Cloud Free Tier: What You Get

**Always Free** (No credit card required after signup):
- 2 x AMD VMs (1/8 OCPU, 1GB RAM each) OR 1 x ARM VM (4 cores, 24GB RAM)
- 200GB block storage (free)
- 10TB data transfer/month
- **MySQL HeatWave** with 32GB free storage
- No time limit!

**This is PERFECT for IndieLens prototype!**

## Step 1: Sign Up for Oracle Cloud

1. Go to: https://www.oracle.com/cloud/free/
2. Click "Start for Free"
3. Sign up (need credit card for verification, won't be charged)
4. Verify email

## Step 2: Create VM Instance

1. Log into Oracle Cloud Console: https://cloud.oracle.com/
2. Click hamburger menu → **Compute** → **Instances**
3. Click **"Create Instance"**

**Configure VM:**
- **Name**: `indielens-server`
- **Image**: **Canonical Ubuntu 22.04** (choose latest)
- **Shape**: Choose **ARM-based Ampere** (better free tier!)
  - Select: **VM.Standard.A1.Flex**
  - **OCPUs**: 4 (max for always free)
  - **Memory**: 24 GB (max for always free)
- **Networking**: Use default VCN
- **SSH Keys**: 
  - Click "Save Private Key" and "Save Public Key"
  - Save the private key somewhere safe!
- Click **"Create"**

Wait 2-3 minutes for instance to boot.

## Step 3: Configure Security List (Important!)

Your VM needs to accept HTTP/HTTPS traffic:

1. Click on your instance
2. Click on the **Subnet** name
3. Click on **Security Lists** → **Default Security List**
4. Click **"Add Ingress Rules"**

**Add these 3 rules:**

1. SSH access:
   - **Source**: `0.0.0.0/0`
   - **IP Protocol**: TCP
   - **Destination Port Range**: `22`

2. HTTP access:
   - **Source**: `0.0.0.0/0`
   - **IP Protocol**: TCP
   - **Destination Port Range**: `80`

3. Custom port for API:
   - **Source**: `0.0.0.0/0`
   - **IP Protocol**: TCP
   - **Destination Port Range**: `5179`

Click **"Add Ingress Rules"** for each.

## Step 4: SSH Into Your Server

**On Windows** (using the private key you saved):

```powershell
# Move the private key somewhere accessible
# e.g., C:\Users\joao\.ssh\oracle-key.pem

# Make sure it's in the right location
ssh -i C:\Users\joao\.ssh\oracle-key.pem ubuntu@YOUR_IP_ADDRESS

# Replace YOUR_IP_ADDRESS with the IP shown in Oracle Console
```

**First time will ask to add to known hosts**: Type "yes"

## Step 5: Install Dependencies

Once logged in, run these commands:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MySQL
sudo apt install -y mysql-server

# Install Nginx
sudo apt install -y nginx

# Install build tools (for C++ compilation)
sudo apt install -y build-essential g++ make cmake

# Install PM2 (process manager)
sudo npm install -g pm2

# Verify installations
node --version
npm --version
mysql --version
nginx -v
```

## Step 6: Setup MySQL Database

```bash
# Secure MySQL installation
sudo mysql_secure_installation
# Press Enter for root password (default is empty)
# Answer: n, y, y, y, y

# Create database and user
sudo mysql -u root -p
# (Press Enter for no password)

# Inside MySQL:
CREATE DATABASE indielens CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'indielens'@'localhost' IDENTIFIED BY 'choose_a_strong_password';
GRANT ALL PRIVILEGES ON indielens.* TO 'indielens'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Save this password somewhere safe!**

## Step 7: Upload Your Code

**Option A: Using Git (Recommended)**

```bash
# On your server
cd ~
git clone https://github.com/YOUR_USERNAME/indielens.git
cd indielens
```

**Option B: Using SCP (from your Windows machine)**

```powershell
# In PowerShell on YOUR computer
scp -i C:\Users\joao\.ssh\oracle-key.pem -r C:\Users\joao\indielens ubuntu@YOUR_IP_ADDRESS:~/
```

Then on server:
```bash
cd ~/indielens
```

## Step 8: Setup Database Schema

```bash
# Import schema
sudo mysql -u indielens -p indielens < db/schema.sql
# Enter the password you created

# Optionally seed with demo data
sudo mysql -u indielens -p indielens < db/seed_demo.sql
```

## Step 9: Configure C++ Backend

**Note**: You'll need to either:
- Cross-compile from Windows to Linux, OR
- Build directly on the Ubuntu server

**Simplest approach**: Build on the server!

```bash
# Install additional dependencies for C++ build
sudo apt install -y libmysqlcppconn-dev libcurl4-openssl-dev

# Build the C++ backend
cd ~/indielens/cpp
# You may need to adapt the Visual Studio project for Linux
# Create a simple Makefile or CMakeLists.txt

# For now, let's skip C++ backend compilation if complex
# We'll use a simplified Node.js-only backend for prototype
```

**Alternative**: Create a Node.js-only version that doesn't require C++!

## Step 10: Setup Node.js Bridge

```bash
cd ~/indielens/web/server

# Create .env file with database credentials
nano .env
```

Add:
```
DB_HOST=localhost
DB_USER=indielens
DB_PASSWORD=your_password_here
DB_NAME=indielens
PORT=5179
STEAM_API_KEY=your_steam_key
```

**Or** update `server.js` to read from environment variables.

```bash
# Install dependencies
npm install

# Test the server
npm start
```

Press `Ctrl+C` to stop it.

## Step 11: Build React Frontend

```bash
cd ~/indielens/web/ui

# Install dependencies
npm install

# Update API base URL for production
# Edit src/App.jsx and change apiBase to your server IP
# Or use environment variable
export VITE_API_BASE=http://YOUR_IP:5179

# Build for production
npm run build
```

## Step 12: Configure Nginx

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/indielens
```

Paste:
```nginx
server {
    listen 80;
    server_name YOUR_PUBLIC_IP;

    # Serve React frontend
    root /home/ubuntu/indielens/web/ui/dist;
    index index.html;

    # Handle React Router
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API to Node.js
    location /api {
        proxy_pass http://localhost:5179;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/indielens /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

## Step 13: Start with PM2

```bash
# Start Node.js server with PM2
cd ~/indielens/web/server
pm2 start server.js --name indielens-api

# Save PM2 config
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Copy the command it shows and run it
```

## Step 14: Test Your Deployment!

Open in browser: `http://YOUR_PUBLIC_IP`

Should work! 🎉

## Troubleshooting

**"502 Bad Gateway"**
- Check PM2 is running: `pm2 status`
- Check logs: `pm2 logs indielens-api`
- Check port 5179 is correct

**"Cannot connect"**
- Check security list rules in Oracle Cloud
- Verify ports 80, 5179 are open
- Check firewall: `sudo ufw status`

**"Database connection failed"**
- Test MySQL: `sudo mysql -u indielens -p`
- Check credentials in .env
- Verify database exists: `SHOW DATABASES;`

**"Blank page"**
- Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
- Verify React build: `ls -la /home/ubuntu/indielens/web/ui/dist`

## Optional: Add Domain Name (Free with Freenom)

1. Get free domain from: https://www.freenom.com
2. Point domain to your Oracle IP
3. Update Nginx `server_name` to your domain
4. Get free SSL with Let's Encrypt:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.tk
   ```

## Next Steps

- ✅ Monitor usage: `pm2 monit`
- ✅ Check logs: `pm2 logs`
- ✅ Update code: `git pull && pm2 restart indielens-api`
- ✅ Setup backups for database

## Cost

**ZERO DOLLARS** - All within Oracle Cloud always free tier! 🎉

---

**Total setup time**: 2-3 hours
**Complexity**: Medium
**Result**: Professional, permanent public demo





















