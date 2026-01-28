#!/bin/bash
# Script to create all new server files for Confluent/Google Cloud integration

cd /root/indielens/web/server

# Create confluent-producer.js
cat > confluent-producer.js << 'ENDFILE'
import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';

dotenv.config();

let kafka = null;
let producer = null;
let isConnected = false;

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

export async function streamRatingToConfluent(ratingData) {
  if (!producer || !isConnected) {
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
          action: activityData.action,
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

initializeKafka();
ENDFILE

echo "Created confluent-producer.js"

# Create confluent-consumer.js
cat > confluent-consumer.js << 'ENDFILE'
import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
import { processRatingWithAI } from './vertex-ai-integration.js';
import { broadcastScoreUpdate } from './realtime-websocket.js';

dotenv.config();

let kafka = null;
let consumer = null;
let isRunning = false;

function initializeConsumer() {
  const broker = process.env.CONFLUENT_BROKER;
  const apiKey = process.env.CONFLUENT_API_KEY;
  const apiSecret = process.env.CONFLUENT_API_SECRET;

  if (!broker || !apiKey || !apiSecret) {
    console.log('[CONFLUENT CONSUMER] Not configured - skipping consumer setup');
    return null;
  }

  try {
    kafka = new Kafka({
      clientId: 'indielens-consumer',
      brokers: [broker],
      ssl: true,
      sasl: {
        mechanism: 'plain',
        username: apiKey,
        password: apiSecret,
      },
    });

    consumer = kafka.consumer({ groupId: 'indielens-consumer-group' });
    console.log('[CONFLUENT CONSUMER] Consumer initialized');
    return consumer;
  } catch (error) {
    console.error('[CONFLUENT CONSUMER] Failed to initialize:', error.message);
    return null;
  }
}

export async function startConsumer() {
  if (!consumer) {
    const c = initializeConsumer();
    if (!c) return false;
  }

  if (isRunning) {
    console.log('[CONFLUENT CONSUMER] Already running');
    return true;
  }

  try {
    await consumer.connect();
    await consumer.subscribe({ topic: 'user-ratings', fromBeginning: false });
    
    console.log('[CONFLUENT CONSUMER] Subscribed to user-ratings topic');

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const ratingData = JSON.parse(message.value.toString());
          console.log(`[CONFLUENT CONSUMER] Processing rating: ${ratingData.steamId} rated ${ratingData.appid}`);

          const aiInsights = await processRatingWithAI(ratingData);

          if (aiInsights && aiInsights.newScore !== undefined) {
            await broadcastScoreUpdate({
              appid: ratingData.appid,
              gameName: ratingData.gameName,
              newScore: aiInsights.newScore,
              ratingCount: aiInsights.ratingCount || 1,
              aiInsight: aiInsights.insight || null,
            });
          }
        } catch (error) {
          console.error('[CONFLUENT CONSUMER] Error processing message:', error.message);
        }
      },
    });

    isRunning = true;
    console.log('[CONFLUENT CONSUMER] Consumer started and running');
    return true;
  } catch (error) {
    console.error('[CONFLUENT CONSUMER] Failed to start consumer:', error.message);
    isRunning = false;
    return false;
  }
}

export async function stopConsumer() {
  if (consumer && isRunning) {
    try {
      await consumer.disconnect();
      isRunning = false;
      console.log('[CONFLUENT CONSUMER] Consumer stopped');
    } catch (error) {
      console.error('[CONFLUENT CONSUMER] Error stopping:', error.message);
    }
  }
}

initializeConsumer();
ENDFILE

echo "Created confluent-consumer.js"

# Note: vertex-ai-integration.js and realtime-websocket.js are too long for heredoc
# They need to be uploaded separately or created in parts

echo "Script complete. Note: vertex-ai-integration.js and realtime-websocket.js need to be created separately."



