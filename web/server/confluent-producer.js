import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Kafka client for Confluent Cloud
let kafka = null;
let producer = null;
let isConnected = false;

// Initialize Kafka connection (graceful fallback if not configured)
function initializeKafka() {
  const broker = process.env.CONFLUENT_BROKER;
  const apiKey = process.env.CONFLUENT_API_KEY;
  const apiSecret = process.env.CONFLUENT_API_SECRET;

  if (!broker || !apiKey || !apiSecret) {
    console.log('[CONFLUENT] Not configured - set CONFLUENT_BROKER, CONFLUENT_API_KEY, CONFLUENT_API_SECRET');
    return null;
  }

  try {
    kafka = new Kafka({
      clientId: 'indielens-producer',
      brokers: [broker],
      ssl: true,
      sasl: {
        mechanism: 'plain',
        username: apiKey,
        password: apiSecret,
      },
    });

    producer = kafka.producer();
    console.log('[CONFLUENT] Producer initialized');
    return producer;
  } catch (error) {
    console.error('[CONFLUENT] Failed to initialize:', error.message);
    return null;
  }
}

// Connect producer (call once at startup)
export async function connectProducer() {
  if (!producer) {
    const p = initializeKafka();
    if (!p) return false;
  }

  if (isConnected) {
    return true;
  }

  try {
    await producer.connect();
    isConnected = true;
    console.log('[CONFLUENT] Producer connected');
    return true;
  } catch (error) {
    console.error('[CONFLUENT] Failed to connect producer:', error.message);
    isConnected = false;
    return false;
  }
}

// Stream user rating to Confluent
export async function streamRatingToConfluent(ratingData) {
  if (!producer || !isConnected) {
    // Try to connect if not connected
    const connected = await connectProducer();
    if (!connected) {
      console.log('[CONFLUENT] Producer not available, skipping stream');
      return false;
    }
  }

  try {
    const message = {
      topic: 'user-ratings',
      messages: [{
        key: `${ratingData.steamId}-${ratingData.appid}-${Date.now()}`,
        value: JSON.stringify({
          steamId: String(ratingData.steamId),
          appid: Number(ratingData.appid),
          rating: Number(ratingData.rating),
          weight: ratingData.weight || null,
          profileMatch: ratingData.profileMatch || null,
          engagement: ratingData.engagement || null,
          penaltyAPH: ratingData.penaltyAPH || null,
          weightedScore: ratingData.weightedScore || null,
          reviewText: ratingData.reviewText || null,
          timestamp: new Date().toISOString(),
          gameName: ratingData.gameName || null,
        }),
      }],
    };

    await producer.send(message);
    console.log(`[CONFLUENT] Rating streamed: ${ratingData.steamId} rated ${ratingData.appid} with ${ratingData.rating}`);
    return true;
  } catch (error) {
    console.error('[CONFLUENT] Failed to stream rating:', error.message);
    return false;
  }
}

// Stream game update event
export async function streamGameUpdate(gameData) {
  if (!producer || !isConnected) {
    const connected = await connectProducer();
    if (!connected) return false;
  }

  try {
    await producer.send({
      topic: 'game-updates',
      messages: [{
        key: `game-${gameData.appid}`,
        value: JSON.stringify({
          appid: Number(gameData.appid),
          name: gameData.name || null,
          developer: gameData.developer || null,
          genres: gameData.genres || [],
          tags: gameData.tags || [],
          timestamp: new Date().toISOString(),
        }),
      }],
    });
    console.log(`[CONFLUENT] Game update streamed: ${gameData.appid}`);
    return true;
  } catch (error) {
    console.error('[CONFLUENT] Failed to stream game update:', error.message);
    return false;
  }
}

// Stream user activity (browsing, searching, etc.)
export async function streamUserActivity(activityData) {
  if (!producer || !isConnected) {
    const connected = await connectProducer();
    if (!connected) return false;
  }

  try {
    await producer.send({
      topic: 'user-activity',
      messages: [{
        key: `${activityData.steamId}-${Date.now()}`,
        value: JSON.stringify({
          steamId: String(activityData.steamId),
          action: activityData.action, // 'browse', 'search', 'view_game', etc.
          appid: activityData.appid || null,
          query: activityData.query || null,
          timestamp: new Date().toISOString(),
        }),
      }],
    });
    return true;
  } catch (error) {
    console.error('[CONFLUENT] Failed to stream user activity:', error.message);
    return false;
  }
}

// Disconnect producer (call on shutdown)
export async function disconnectProducer() {
  if (producer && isConnected) {
    try {
      await producer.disconnect();
      isConnected = false;
      console.log('[CONFLUENT] Producer disconnected');
    } catch (error) {
      console.error('[CONFLUENT] Error disconnecting:', error.message);
    }
  }
}

// Initialize on module load (will connect when first used)
initializeKafka();



