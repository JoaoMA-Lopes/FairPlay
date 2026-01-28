# Quick ngrok Setup (5 Minutes)

## Step 1: Download ngrok
Go to: https://ngrok.com/download

Download the Windows version and extract it somewhere (e.g., `C:\ngrok\`)

## Step 2: Start Your Servers Locally

**Terminal 1** (Backend):
```powershell
cd C:\Users\joao\indielens\web\server
npm start
```
Should see: "IndieLens bridge listening on 5179"

**Terminal 2** (Frontend):
```powershell
cd C:\Users\joao\indielens\web\ui
npm run dev
```
Should see: "Local: http://localhost:5173"

## Step 3: Create ngrok Account (Free)
1. Go to https://dashboard.ngrok.com/signup
2. Sign up (free)
3. Get your authtoken from dashboard
4. Copy the token

## Step 4: Configure ngrok
```powershell
cd C:\ngrok
.\ngrok.exe config add-authtoken YOUR_TOKEN_HERE
```

## Step 5: Expose Localhost

**Terminal 3** (ngrok):
```powershell
cd C:\ngrok
.\ngrok.exe http 5173
```

You'll see:
```
Forwarding  https://abc123.ngrok-free.app -> http://localhost:5173
```

**Copy that URL** - that's your public demo URL! 🎉

## Important Notes

⚠️ **Your computer must stay on** while using this URL
⚠️ **URL changes** each time you restart ngrok (unless you pay for a static domain)
✅ **Free tier** has 40 connections/minute limit
✅ **Works perfectly** for demo video and quick testing

## For Demo Video

1. Start all 3 terminals
2. Open the ngrok URL in your browser
3. Record your demo
4. Done!

## Optional: Keep ngrok Running

If you want to keep it running even after closing the terminal:

```powershell
# Create a startup script
@"
cd C:\ngrok
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\ngrok.exe http 5173"
"@ | Out-File -FilePath "C:\start_ngrok.ps1"

# Double-click start_ngrok.ps1 anytime
```

## Troubleshooting

**"ngrok not found"**
- Make sure you're in the folder where you extracted ngrok
- Or add `C:\ngrok` to your PATH

**"401 Unauthorized"**
- Make sure you added your authtoken
- Check dashboard for correct token

**"Connection refused"**
- Make sure your servers are running first
- Check ports 5179 and 5173 are correct

---

## Next: Want Permanent Hosting?

See `PUBLIC_HOSTING_OPTIONS.md` for VPS setup with your Vultr credits!





















