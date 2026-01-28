import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
import { processRatingWithAI } from './vertex-ai-integration.js';
import { broadcastScoreUpdate } from './realtime-websocket.js';

dotenv.config();

let kafka = null;
let consumer = null;
let isRunning = false;

// Initialize Kafka consumer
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

// Start consuming from user-ratings topic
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

          // Process with Vertex AI to generate insights/predictions
          const aiInsights = await processRatingWithAI(ratingData);

          // Broadcast real-time score update to connected clients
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

// Stop consumer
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

// Initialize on module load
initializeConsumer();



