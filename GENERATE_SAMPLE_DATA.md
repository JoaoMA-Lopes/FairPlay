# Generate Sample Data for Hackathon Demo

## Overview

This script generates realistic sample rating data to demonstrate the Confluent + Google Cloud Vertex AI integration for your hackathon submission.

## What It Does

1. **Generates Sample Ratings**: Creates realistic ratings for popular games
2. **Streams to Confluent**: Each rating is automatically streamed to Kafka
3. **Triggers AI Processing**: Consumer processes each rating with Vertex AI
4. **Creates Real-time Updates**: WebSocket broadcasts updates to frontend

## Usage

### Basic Usage (20 ratings, 2 second delay)

```bash
cd /root/indielens/web/server
node generate-sample-data.js
```

### Custom Usage

```bash
# Generate 50 ratings with 1 second delay between each
node generate-sample-data.js 50 1000

# Generate 100 ratings with 5 second delay (for slower demo)
node generate-sample-data.js 100 5000
```

## Sample Games Included

The script includes ratings for popular games:
- Enter the Gungeon
- Stardew Valley
- GTA V
- CS:GO
- Red Dead Redemption 2
- Cyberpunk 2077
- ELDEN RING
- Lethal Company
- Baldur's Gate 3
- Team Fortress 2

## What You'll See

### In Console:
```
✅ [1/20] 99104831 rated "Enter the Gungeon" (311690) with 85/100 (weight: 92.3%)
✅ [2/20] 99104831 rated "Stardew Valley" (413150) with 95/100 (weight: 97.1%)
...
```

### In Confluent Cloud:
- Messages appearing in `user-ratings` topic in real-time
- Consumer processing each message
- Data lineage showing producer → topic → consumer

### In Server Logs:
```
[CONFLUENT] Rating streamed: 76561199104831211 rated 311690 with 85
[CONFLUENT CONSUMER] Processing rating: 76561199104831211 rated 311690
[VERTEX AI] Processing rating with AI...
```

### In Your Website:
- Ratings appearing in game pages
- Scores updating in real-time
- WebSocket notifications (if frontend connected)

## Use Cases for Demo Video

### 1. Show Real-time Streaming
- Run script while recording
- Show Confluent Cloud dashboard
- Watch messages appear in real-time

### 2. Show Consumer Processing
- Check server logs
- Show consumer processing messages
- Show AI insights being generated

### 3. Show Real-time Updates
- Open website in browser
- Run script
- Watch scores update live

### 4. Show Data Volume
- Generate 50-100 ratings
- Show multiple games being rated
- Demonstrate system handling load

## Tips for Demo

1. **Start with Small Batch**: Generate 10-20 ratings first to test
2. **Use Realistic Delays**: 2-3 seconds between ratings looks natural
3. **Show Multiple Views**: 
   - Confluent dashboard
   - Server logs
   - Website frontend
4. **Highlight Real-time**: Emphasize that updates happen instantly
5. **Show AI Insights**: Once Vertex AI is configured, highlight the AI-generated insights

## Integration with Vertex AI

Once Vertex AI is configured, the consumer will:
- Process each rating with Gemini
- Generate insights about score impact
- Calculate predictions
- Broadcast updates

## Troubleshooting

### "Cannot connect to database"
- Check `.env` has correct DB credentials
- Verify MySQL is running

### "Confluent not configured"
- Make sure Confluent credentials are in `.env`
- Check producer is connected

### "No messages in Confluent"
- Verify topic name is `user-ratings`
- Check producer is streaming successfully

## Next Steps

1. **Test Script**: Run with small batch first
2. **Record Demo**: Use script during video recording
3. **Show Results**: Highlight Confluent dashboard and website
4. **Explain Process**: Walk through the data flow

Good luck with your demo! 🚀


