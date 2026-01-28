# Testing the Full Real-Time Pipeline

## Complete Pipeline Flow

```
User submits rating
    ↓
Saved to MySQL database
    ↓
Streamed to Confluent Kafka (user-ratings topic)
    ↓
Consumer processes stream
    ↓
Vertex AI generates insights
    ↓
WebSocket broadcasts update
    ↓
Frontend updates score in real-time
```

## Step-by-Step Testing Guide

### Step 1: Monitor Server Logs (Terminal 1)

On your server, open a terminal and watch the logs in real-time:

```bash
pm2 logs indielens --lines 0
```

This will show new log entries as they happen. Keep this terminal open.

### Step 2: Check Confluent Cloud (Browser Tab 1)

1. Go to https://confluent.cloud/
2. Navigate to: **Topics** → **user-ratings**
3. Click on the topic
4. Go to **Messages** tab
5. Keep this tab open to see messages appear in real-time

### Step 3: Open Your Website (Browser Tab 2)

1. Go to http://161.35.133.125
2. Log in with your account
3. Navigate to a game page (e.g., Enter the Gungeon - appid 311690)
4. Open browser Developer Tools (F12)
5. Go to **Console** tab
6. You should see WebSocket connection messages

### Step 4: Submit a Rating

1. On the game page, submit a rating (e.g., 85/100)
2. Click "Submit Rating" or "Rate Game"

### Step 5: Watch the Pipeline in Action

#### In Server Logs (Terminal 1), you should see:

```
[CONFLUENT] Rating streamed: 76561199104831211 rated 311690 with 85
[CONFLUENT CONSUMER] Processing rating: 76561199104831211 rated 311690
[VERTEX AI] Processing rating with AI...
[VERTEX AI] Generated insights: ...
[WEBSOCKET] Broadcasting score update: ...
```

#### In Confluent Cloud (Browser Tab 1), you should see:

- A new message appear in the `user-ratings` topic
- Click on the message to see the JSON data:
  ```json
  {
    "steamId": "76561199104831211",
    "appid": 311690,
    "rating": 85,
    "weight": 0.965,
    "gameName": "Enter the Gungeon",
    "timestamp": "2025-12-28T06:15:00.000Z"
  }
  ```

#### In Browser Console (Browser Tab 2), you should see:

```
WebSocket connected
Received message: {"type":"scoreUpdate","data":{...}}
```

#### On the Website (Browser Tab 2), you should see:

- The game score update in real-time
- A notification or visual indicator showing the update
- The score breakdown refresh

## Quick Test Commands

### Test 1: Check All Services Are Running

```bash
# On server
pm2 logs indielens --lines 5 | grep -E "CONFLUENT|VERTEX|WEBSOCKET"
```

You should see:
- `[CONFLUENT] Producer connected`
- `[CONFLUENT CONSUMER] Consumer started and running`
- `[VERTEX AI] Initialized with project: coherent-vertex-482605-h8`
- `[WEBSOCKET] WebSocket server ready`

### Test 2: Check Database

```bash
# On server
mysql -u indielens -p indielens -e "SELECT steamid, appid, rating, weight, created_at FROM user_ratings ORDER BY created_at DESC LIMIT 5;"
```

This shows the last 5 ratings in the database.

### Test 3: Check Confluent Messages

In Confluent Cloud:
1. Go to Topics → user-ratings
2. Click "View messages"
3. You should see recent rating events

### Test 4: Test WebSocket Connection

In browser console (F12 → Console):

```javascript
// Check if WebSocket is connected
const ws = new WebSocket('ws://161.35.133.125:5179');
ws.onopen = () => console.log('✅ WebSocket connected');
ws.onmessage = (event) => console.log('📨 Message received:', JSON.parse(event.data));
ws.onerror = (error) => console.error('❌ WebSocket error:', error);
```

## Using the Sample Data Generator

To test with multiple ratings at once:

```bash
# On server
cd /root/indielens/web/server
node generate-sample-data.js 10 2000
```

This will:
- Generate 10 ratings
- Wait 2 seconds between each
- Stream each to Confluent
- Trigger AI processing
- Broadcast WebSocket updates

Watch all three views (logs, Confluent, website) simultaneously!

## Troubleshooting

### No messages in Confluent?
- Check server logs for `[CONFLUENT] Rating streamed`
- Verify Confluent credentials in `.env`
- Check topic name is `user-ratings`

### Consumer not processing?
- Check logs for `[CONFLUENT CONSUMER] Processing rating`
- Verify consumer is subscribed: `[CONFLUENT CONSUMER] Subscribed to user-ratings topic`

### Vertex AI not processing?
- Check logs for `[VERTEX AI] Processing rating with AI...`
- Verify GCP credentials in `.env`
- Check service account has "Vertex AI User" role

### WebSocket not updating?
- Check browser console for connection errors
- Verify WebSocket server is running: `[WEBSOCKET] WebSocket server ready`
- Check if frontend is listening for messages

## Expected Timeline

When you submit a rating:
- **0ms**: Rating saved to database
- **50-100ms**: Streamed to Confluent
- **100-200ms**: Consumer receives message
- **500-2000ms**: Vertex AI processes (first call may be slower)
- **2000-2500ms**: WebSocket broadcasts update
- **2500ms**: Frontend receives and displays update

## Success Indicators

✅ **Pipeline Working** if you see:
1. Rating appears in database
2. Message in Confluent Cloud
3. Consumer processing in logs
4. Vertex AI insights in logs
5. WebSocket message in browser console
6. Score update on website

If all 6 happen, your pipeline is fully operational! 🎉


