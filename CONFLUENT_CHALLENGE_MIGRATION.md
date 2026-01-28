# IndieLens → Confluent Challenge Migration Plan

## Overview
Transform IndieLens into a real-time AI-powered game recommendation platform using **Confluent** for data streaming and **Google Cloud Vertex AI/Gemini** for AI processing.

## Challenge Requirements
✅ **Confluent**: Real-time data streaming platform  
✅ **Google Cloud AI**: Vertex AI or Gemini for AI/ML models  
✅ **Real-time AI**: Apply AI models to streaming data for predictions/experiences  
✅ **Innovation**: Demonstrate how real-time data unlocks real-world challenges with AI

## Architecture Changes

### Current Architecture
```
Steam API → Node.js Server → MySQL → React Frontend
           ↓
      Raindrop/Vultr AI
```

### New Architecture (Confluent Challenge)
```
Steam API → Confluent Kafka → Google Cloud Vertex AI → Real-time Predictions
           ↓                    ↓
      User Ratings Stream    Gemini/Vertex AI
           ↓                    ↓
      Confluent Cloud      Real-time Recommendations
           ↓
      React Frontend (WebSocket/SSE for real-time updates)
```

## Implementation Plan

### Phase 1: Confluent Integration (Week 1)

#### 1.1 Set Up Confluent Cloud
- Create Confluent Cloud account (free tier available)
- Set up Kafka cluster
- Create topics:
  - `user-ratings` - Stream of user rating events
  - `game-updates` - Stream of game metadata updates
  - `user-activity` - Stream of user browsing/activity
  - `ai-predictions` - Stream of AI-generated predictions

#### 1.2 Producer Implementation
**File**: `web/server/confluent-producer.js`
```javascript
// Stream user ratings to Confluent
async function streamRatingToConfluent(ratingData) {
  // Send to 'user-ratings' topic
  // Include: steamId, appid, rating, timestamp, game metadata
}
```

**Integration Points**:
- `/rate` endpoint - Stream rating events
- `/ingest` endpoint - Stream library ingestion events
- User activity tracking - Stream browsing patterns

#### 1.3 Consumer Implementation
**File**: `web/server/confluent-consumer.js`
```javascript
// Consume from Confluent topics
// Process real-time events
// Trigger AI predictions
```

### Phase 2: Google Cloud AI Integration (Week 1-2)

#### 2.1 Replace Raindrop/Vultr with Google Cloud
- Set up Google Cloud project
- Enable Vertex AI API
- Get API credentials
- Set up Gemini API access

#### 2.2 AI Endpoints Migration
**Current**: `/raindrop/summarize` → **New**: `/vertex-ai/summarize`
**Current**: `/raindrop/recommendation` → **New**: `/vertex-ai/recommendation`
**Current**: `/vultr/explain-weight` → **New**: `/vertex-ai/explain-weight`

**File**: `web/server/vertex-ai-integration.js`
```javascript
// Use Vertex AI Gemini models
// Real-time summarization
// Personalized recommendations
// Weight calculation explanations
```

#### 2.3 Real-time AI Processing
- Process streaming data from Confluent
- Apply Vertex AI models to generate predictions
- Stream predictions back to frontend in real-time

### Phase 3: Real-time Features (Week 2)

#### 3.1 Real-time Recommendations
- Consume user activity stream from Confluent
- Apply Vertex AI models to generate real-time recommendations
- Stream recommendations to frontend via WebSocket/SSE

#### 3.2 Real-time Score Updates
- Stream rating events → Process with AI → Update game scores in real-time
- Frontend receives live score updates

#### 3.3 Real-time Trend Analysis
- Analyze streaming data for trending games
- Use Vertex AI to identify patterns
- Display real-time trends on frontend

### Phase 4: Frontend Real-time Updates (Week 2)

#### 4.1 WebSocket/SSE Integration
**File**: `web/ui/src/realtime.js`
```javascript
// Connect to WebSocket endpoint
// Receive real-time updates:
// - Score changes
// - New recommendations
// - Trending games
// - AI-generated insights
```

#### 4.2 Real-time UI Components
- Live score updates
- Real-time recommendation feed
- Trending games dashboard
- AI insights panel

## Code Changes Required

### 1. Server Changes (`web/server/server.js`)

**Add Confluent Producer**:
```javascript
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'indielens-producer',
  brokers: [process.env.CONFLUENT_BROKER],
  ssl: true,
  sasl: {
    mechanism: 'plain',
    username: process.env.CONFLUENT_API_KEY,
    password: process.env.CONFLUENT_API_SECRET,
  },
});

const producer = kafka.producer();
await producer.connect();

// In /rate endpoint:
await producer.send({
  topic: 'user-ratings',
  messages: [{
    key: `${steamId}-${appid}`,
    value: JSON.stringify({
      steamId,
      appid,
      rating,
      timestamp: new Date().toISOString(),
      weight: result.breakdown?.weight,
    }),
  }],
});
```

**Add Vertex AI Integration**:
```javascript
import { VertexAI } from '@google-cloud/vertexai';

const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID,
  location: process.env.GCP_LOCATION,
});

const model = vertexAI.preview.getGenerativeModel({
  model: 'gemini-pro',
});

// Replace Raindrop/Vultr endpoints with Vertex AI
app.post('/vertex-ai/summarize', async (req, res) => {
  const { text } = req.body;
  const result = await model.generateContent(text);
  res.json({ summary: result.response.text() });
});
```

**Add Confluent Consumer**:
```javascript
const consumer = kafka.consumer({ groupId: 'indielens-consumer' });
await consumer.connect();
await consumer.subscribe({ topic: 'user-ratings' });

await consumer.run({
  eachMessage: async ({ topic, partition, message }) => {
    const ratingData = JSON.parse(message.value.toString());
    // Process with Vertex AI
    // Generate real-time predictions
    // Stream to frontend
  },
});
```

### 2. Frontend Changes (`web/ui/src/App.jsx`)

**Add Real-time Updates**:
```javascript
import { useEffect } from 'react';

useEffect(() => {
  const ws = new WebSocket('ws://localhost:5179/realtime');
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.type === 'score-update') {
      // Update game score in real-time
    } else if (data.type === 'recommendation') {
      // Show new AI recommendation
    }
  };
  
  return () => ws.close();
}, []);
```

### 3. New Files to Create

- `web/server/confluent-producer.js` - Kafka producer
- `web/server/confluent-consumer.js` - Kafka consumer
- `web/server/vertex-ai-integration.js` - Google Cloud AI integration
- `web/server/realtime-websocket.js` - WebSocket server for real-time updates
- `web/ui/src/realtime.js` - Frontend real-time client

### 4. Environment Variables

```bash
# Confluent
CONFLUENT_BROKER=your-broker.confluent.cloud:9092
CONFLUENT_API_KEY=your-api-key
CONFLUENT_API_SECRET=your-api-secret

# Google Cloud
GCP_PROJECT_ID=your-project-id
GCP_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json
```

## Dependencies to Add

```json
{
  "dependencies": {
    "kafkajs": "^2.2.4",
    "@google-cloud/vertexai": "^1.0.0",
    "ws": "^8.14.2",
    "@google/generative-ai": "^0.2.1"
  }
}
```

## Key Features to Highlight

1. **Real-time Rating Stream**: User ratings stream to Confluent, processed by Vertex AI
2. **Live Recommendations**: AI generates recommendations based on real-time activity
3. **Dynamic Score Updates**: Game scores update in real-time as ratings stream in
4. **Trending Analysis**: Vertex AI analyzes streaming data to identify trending games
5. **Personalized Insights**: Real-time AI insights based on user's streaming activity

## Submission Requirements Checklist

- ✅ **Hosted URL**: Deploy to Google Cloud Run or App Engine
- ✅ **Code Repository**: Public GitHub repo with open source license (MIT already exists)
- ✅ **Demo Video**: 3-minute video showing real-time features
- ✅ **Text Description**: Explain Confluent + Google Cloud AI integration
- ✅ **Challenge Selection**: Confluent Challenge

## Timeline

- **Week 1**: Confluent setup + basic streaming
- **Week 2**: Google Cloud AI integration + real-time features
- **Week 3**: Frontend real-time updates + polish
- **Week 4**: Testing, demo video, submission

## Cost Considerations

- **Confluent Cloud**: Free tier available (up to 5GB/month)
- **Google Cloud**: $50 credit from hackathon + free tier
- **Vertex AI**: Pay-per-use, but free tier available

## Next Steps

1. Sign up for Confluent Cloud (free tier)
2. Set up Google Cloud project and enable Vertex AI
3. Start with basic Confluent producer/consumer
4. Migrate one AI endpoint at a time
5. Add real-time frontend features
6. Create demo video showing real-time capabilities

## Notes

- Keep existing MySQL database for now (can migrate later if needed)
- Can keep some Raindrop/Vultr code as fallback during migration
- Focus on demonstrating real-time AI capabilities clearly
- Make sure demo video shows Confluent + Google Cloud working together




