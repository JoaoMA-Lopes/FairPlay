# Setup Guide: Confluent + Google Cloud Integration

## Quick Start

You've successfully integrated Confluent and Google Cloud Vertex AI! Here's how to set it up and run it.

## 1. Install Dependencies

```bash
cd web/server
npm install
```

This will install:
- `kafkajs` - Confluent Kafka client
- `@google-cloud/vertexai` - Google Cloud Vertex AI SDK
- `ws` - WebSocket server

## 2. Set Up Confluent Cloud

1. **Sign up for Confluent Cloud** (free tier available):
   - Go to https://www.confluent.io/confluent-cloud/tryfree/
   - Create an account

2. **Create a Kafka Cluster**:
   - In Confluent Cloud console, create a new cluster (Basic cluster is fine for free tier)
   - Note your cluster endpoint (broker URL)

3. **Create Topics**:
   - Go to Topics → Create Topic
   - Create these topics:
     - `user-ratings` (default settings)
     - `game-updates` (optional)
     - `user-activity` (optional)

4. **Get API Credentials**:
   - Go to API Keys → Create Key
   - Save the API Key and API Secret

5. **Add to `.env` file**:
   ```bash
   CONFLUENT_BROKER=your-broker.confluent.cloud:9092
   CONFLUENT_API_KEY=your-api-key
   CONFLUENT_API_SECRET=your-api-secret
   ```

## 3. Set Up Google Cloud

1. **Create Google Cloud Project**:
   - Go to https://console.cloud.google.com/
   - Create a new project (or use existing)
   - Note your Project ID

2. **Enable Vertex AI API**:
   - Go to APIs & Services → Library
   - Search for "Vertex AI API"
   - Click Enable

3. **Get Service Account Credentials**:
   - Go to IAM & Admin → Service Accounts
   - Create a new service account (or use existing)
   - Grant role: "Vertex AI User"
   - Create a JSON key and download it

4. **Add to `.env` file**:
   ```bash
   GCP_PROJECT_ID=your-project-id
   GCP_LOCATION=us-central1
   GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
   ```

## 4. Environment Variables

Create or update `web/server/.env`:

```bash
# Confluent
CONFLUENT_BROKER=your-broker.confluent.cloud:9092
CONFLUENT_API_KEY=your-api-key
CONFLUENT_API_SECRET=your-api-secret

# Google Cloud
GCP_PROJECT_ID=your-project-id
GCP_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=./path/to/service-account-key.json

# Existing variables (keep these)
PORT=5179
STEAM_API_KEY=your-steam-key
# ... other existing vars
```

## 5. Run the Server

```bash
cd web/server
npm start
```

You should see:
```
IndieLens bridge listening on 5179
[WEBSOCKET] WebSocket server ready on ws://localhost:5179
[CONFLUENT] Producer initialized
[CONFLUENT] Producer connected
[CONFLUENT CONSUMER] Consumer initialized
[CONFLUENT CONSUMER] Subscribed to user-ratings topic
[CONFLUENT CONSUMER] Consumer started and running
[VERTEX AI] Initialized with project: your-project-id
```

## 6. Test Real-time Updates

1. **Start the frontend**:
   ```bash
   cd web/ui
   npm run dev
   ```

2. **Submit a rating**:
   - Log in to IndieLens
   - Browse games and rate one
   - Watch the score update in real-time!

3. **Check the console**:
   - You should see Confluent streaming messages
   - Vertex AI processing the rating
   - WebSocket broadcasting updates

## How It Works

### Flow:
1. **User submits rating** → `/rate` endpoint
2. **Rating saved to database** → MySQL
3. **Rating streamed to Confluent** → `user-ratings` topic
4. **Confluent consumer processes** → Reads from topic
5. **Vertex AI generates insights** → Processes rating with Gemini
6. **WebSocket broadcasts update** → Real-time to frontend
7. **Frontend updates score** → Live score change visible

### Real-time Features:
- ✅ Scores update instantly when ratings are submitted
- ✅ AI-generated insights about rating impact
- ✅ WebSocket connection with auto-reconnect
- ✅ Visual indicators when scores update (pulse animation)

## Troubleshooting

### Confluent Issues:
- **"Producer not available"**: Check CONFLUENT_BROKER, CONFLUENT_API_KEY, CONFLUENT_API_SECRET
- **"Failed to connect"**: Verify broker URL format (should be `hostname:9092`)
- **"Topic not found"**: Create the `user-ratings` topic in Confluent Cloud

### Google Cloud Issues:
- **"Not configured"**: Check GCP_PROJECT_ID is set
- **"Failed to initialize"**: Verify GOOGLE_APPLICATION_CREDENTIALS path is correct
- **"Permission denied"**: Ensure service account has "Vertex AI User" role

### WebSocket Issues:
- **Connection fails**: Check server is running on correct port
- **No updates**: Verify Confluent consumer is running (check server logs)
- **Frontend not connecting**: Check WebSocket URL matches server URL

## Next Steps

1. **Deploy to production**:
   - Use Google Cloud Run for server
   - Use Confluent Cloud (already cloud-hosted)
   - Update frontend WebSocket URL for production

2. **Add more real-time features**:
   - Stream game updates
   - Stream user activity
   - Generate more AI insights

3. **Monitor and optimize**:
   - Check Confluent Cloud metrics
   - Monitor Vertex AI usage
   - Optimize WebSocket connections

## Files Created/Modified

### New Files:
- `web/server/confluent-producer.js` - Streams ratings to Kafka
- `web/server/confluent-consumer.js` - Processes rating streams
- `web/server/vertex-ai-integration.js` - Google Cloud AI processing
- `web/server/realtime-websocket.js` - WebSocket server for real-time updates

### Modified Files:
- `web/server/server.js` - Integrated Confluent and WebSocket
- `web/server/package.json` - Added dependencies
- `web/ui/src/App.jsx` - Added real-time WebSocket client

## Cost Estimates

- **Confluent Cloud**: Free tier (5GB/month) - sufficient for development
- **Google Cloud Vertex AI**: Pay-per-use, but free tier available
- **Total**: ~$0-10/month for development/testing

## Demo Video Tips

When creating your demo video, show:
1. User submitting a rating
2. Score updating in real-time (watch the pulse animation)
3. Console logs showing Confluent streaming
4. Console logs showing Vertex AI processing
5. Multiple users rating the same game (scores update live)

Good luck with your submission! 🚀



