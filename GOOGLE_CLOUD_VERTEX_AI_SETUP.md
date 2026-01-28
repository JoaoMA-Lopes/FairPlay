# Google Cloud Vertex AI Setup Guide

## Step-by-Step Instructions

### Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click the project dropdown at the top
3. Click "New Project"
4. Enter project name: `indielens-hackathon` (or any name you prefer)
5. Click "Create"
6. **Note your Project ID** (shown in the project card, e.g., `indielens-hackathon-123456`)

### Step 2: Enable Vertex AI API

1. In Google Cloud Console, go to **APIs & Services** → **Library** (or search "APIs" in top search bar)
2. Search for "Vertex AI API"
3. Click on "Vertex AI API"
4. Click "Enable"
5. Wait for it to enable (may take 30-60 seconds)

### Step 3: Create Service Account

1. Go to **IAM & Admin** → **Service Accounts**
2. Click "Create Service Account"
3. **Service account name**: `indielens-vertex-ai` (or any name)
4. **Service account ID**: (auto-filled, keep default)
5. Click "Create and Continue"
6. **Grant access**: 
   - Role: Search for and select **"Vertex AI User"**
   - Click "Continue"
7. Click "Done" (skip optional step)

### Step 4: Create and Download JSON Key

1. In the Service Accounts list, find your new service account
2. Click on it (the email/name)
3. Go to **Keys** tab
4. Click "Add Key" → "Create new key"
5. Select **JSON** format
6. Click "Create"
7. **IMPORTANT**: The JSON file will download automatically - **SAVE THIS FILE!** You won't be able to download it again.

### Step 5: Upload Credentials to Server

From your **local Windows machine** (PowerShell):

```powershell
# Navigate to where the JSON file was downloaded (usually Downloads folder)
cd C:\Users\joao\Downloads

# Upload to server (replace filename with your actual JSON filename)
scp *-*.json root@161.35.133.125:/root/indielens/web/server/service-account-key.json
```

Or if you know the exact filename:
```powershell
scp indielens-hackathon-123456-abc123def456.json root@161.35.133.125:/root/indielens/web/server/service-account-key.json
```

### Step 6: Add to Server .env File

On your server:

```bash
nano /root/indielens/web/server/.env
```

Add these lines (replace with your actual Project ID):

```bash
GCP_PROJECT_ID=your-project-id-here
GCP_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=/root/indielens/web/server/service-account-key.json
```

Save: Ctrl+O, Enter, Ctrl+X

### Step 7: Restart Server

```bash
pm2 restart indielens
pm2 logs indielens --lines 30
```

### Step 8: Verify It's Working

You should see:
```
[VERTEX AI] Initialized with project: your-project-id
```

Instead of:
```
[VERTEX AI] Not configured - set GCP_PROJECT_ID
```

## Troubleshooting

### "Permission denied" when uploading JSON
- Make sure you're using the correct path
- Check file permissions on server

### "API not enabled" error
- Make sure Vertex AI API is enabled in the project
- Wait a few minutes after enabling (can take time to propagate)

### "Service account key not found"
- Verify the file was uploaded: `ls -la /root/indielens/web/server/service-account-key.json`
- Check the path in `.env` matches the actual file location

### "Invalid credentials"
- Make sure the JSON file is complete (not corrupted)
- Verify the service account has "Vertex AI User" role

## Cost Notes

- **Free Tier**: Google Cloud offers free tier for Vertex AI
- **Pricing**: Pay-per-use after free tier
- **Estimated Cost**: Very low for hackathon testing (< $1-5)
- **Hackathon Credits**: Check if hackathon provides Google Cloud credits

## Next Steps After Setup

Once Vertex AI is working:
1. Submit a rating
2. Check logs for AI processing:
   ```
   [CONFLUENT CONSUMER] Processing rating: ...
   [VERTEX AI] Processing rating with AI...
   ```
3. Check for AI insights in the response
4. Test real-time WebSocket updates

Good luck! 🚀


