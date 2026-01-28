import { VertexAI } from '@google-cloud/vertexai';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let vertexAI = null;
let model = null;
let dbPool = null;

// Initialize Vertex AI
function initializeVertexAI() {
  const projectId = process.env.GCP_PROJECT_ID;
  const location = process.env.GCP_LOCATION || 'us-central1';
  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (!projectId) {
    console.log('[VERTEX AI] Not configured - set GCP_PROJECT_ID');
    return null;
  }

  try {
    // Initialize Vertex AI
    // Use 'global' location for better model availability
    vertexAI = new VertexAI({
      project: projectId,
      location: 'global', // Use global instead of region-specific
    });

    // Get Gemini model - use gemini-1.5-flash (without version suffix)
    // Note: Model availability depends on region and API enablement
    model = vertexAI.preview.getGenerativeModel({
      model: 'gemini-1.5-flash',
    });

    console.log('[VERTEX AI] Initialized with project:', projectId);
    return model;
  } catch (error) {
    console.error('[VERTEX AI] Failed to initialize:', error.message);
    return null;
  }
}

// Get database pool (reuse from server.js pattern)
function getDbPool() {
  if (dbPool) return dbPool;
  
  try {
    const cfgPath = process.env.INDIELENS_CONFIG || path.resolve(__dirname, '../../cpp/config.json');
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    dbPool = mysql.createPool({
      host: cfg.mysql.host || '127.0.0.1',
      port: 3306,
      user: cfg.mysql.user,
      password: cfg.mysql.password,
      database: cfg.mysql.schema,
      waitForConnections: true,
      connectionLimit: 5,
    });
    return dbPool;
  } catch (e) {
    console.warn('[VERTEX AI] Database not available:', e.message);
    return null;
  }
}

// Process rating with AI to generate insights and calculate new score
export async function processRatingWithAI(ratingData) {
  if (!model) {
    const m = initializeVertexAI();
    if (!m) {
      // Fallback: return basic score calculation
      return calculateScoreFallback(ratingData);
    }
  }

  try {
    // Get current game score from database
    const pool = getDbPool();
    let currentScore = null;
    let ratingCount = 0;

    if (pool) {
      try {
        const [rows] = await pool.query(
          `SELECT 
            SUM(weight) as sum_weights,
            SUM(rating * weight) as sum_weighted,
            COUNT(*) as rating_count
          FROM user_ratings
          WHERE appid = ?`,
          [ratingData.appid]
        );

        if (rows.length > 0 && rows[0].sum_weights && rows[0].sum_weights > 0) {
          currentScore = parseFloat(rows[0].sum_weighted) / parseFloat(rows[0].sum_weights);
          ratingCount = parseInt(rows[0].rating_count) || 0;
        }
      } catch (e) {
        console.warn('[VERTEX AI] Could not fetch current score:', e.message);
      }
    }

    // Use Vertex AI to generate insight about this rating
    const prompt = `A user just rated a game "${ratingData.gameName || 'Unknown'}" with a score of ${ratingData.rating}/100. 
Their rating has a weight of ${((ratingData.weight || 0) * 100).toFixed(1)}% based on their profile match, engagement, and playtime.
${currentScore ? `The current average score is ${currentScore.toFixed(1)}/100 from ${ratingCount} ratings.` : 'This is the first rating for this game.'}

Generate a brief insight (1-2 sentences) about what this rating means for the game's overall score and community perception. Be concise and informative.`;

    let aiInsight = null;
    try {
      const result = await model.generateContent(prompt);
      aiInsight = result.response.text();
    } catch (aiError) {
      console.warn('[VERTEX AI] Failed to generate insight:', aiError.message);
      aiInsight = `This ${ratingData.rating}/100 rating ${currentScore ? `will ${ratingData.rating > currentScore ? 'increase' : 'decrease'} the game's score` : 'sets the initial score'} for "${ratingData.gameName || 'this game'}".`;
    }

    // Calculate new score (if we have database access)
    let newScore = currentScore;
    if (pool && ratingData.weightedScore !== null && ratingData.weightedScore !== undefined) {
      // Recalculate with new rating included
      try {
        const [rows] = await pool.query(
          `SELECT 
            SUM(weight) as sum_weights,
            SUM(rating * weight) as sum_weighted
          FROM user_ratings
          WHERE appid = ?`,
          [ratingData.appid]
        );

        if (rows.length > 0 && rows[0].sum_weights && rows[0].sum_weights > 0) {
          newScore = parseFloat(rows[0].sum_weighted) / parseFloat(rows[0].sum_weights);
          ratingCount = parseInt(rows[0].rating_count) || 0;
        }
      } catch (e) {
        // Use fallback calculation
        if (currentScore !== null && ratingCount > 0) {
          // Approximate: weighted average
          newScore = currentScore; // Will be updated by database query
        }
      }
    }

    return {
      newScore: newScore !== null ? parseFloat(newScore.toFixed(1)) : null,
      ratingCount: ratingCount + 1,
      insight: aiInsight,
      source: 'vertex-ai',
    };
  } catch (error) {
    console.error('[VERTEX AI] Error processing rating:', error.message);
    return calculateScoreFallback(ratingData);
  }
}

// Fallback score calculation (when Vertex AI is not available)
function calculateScoreFallback(ratingData) {
  return {
    newScore: ratingData.rating,
    ratingCount: 1,
    insight: `New rating of ${ratingData.rating}/100 submitted for "${ratingData.gameName || 'this game'}".`,
    source: 'fallback',
  };
}

// Summarize game description using Vertex AI
export async function summarizeWithVertexAI(text, maxLength = 200) {
  if (!model) {
    const m = initializeVertexAI();
    if (!m) {
      // Fallback to simple truncation
      const cleanText = text.replace(/<[^>]*>/g, '').trim();
      return cleanText.length > maxLength ? cleanText.substring(0, maxLength - 3) + '...' : cleanText;
    }
  }

  try {
    const prompt = `Summarize the following game description in ${maxLength} characters or less. Keep it concise and informative:\n\n${text}`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.warn('[VERTEX AI] Summarization failed:', error.message);
    // Fallback
    const cleanText = text.replace(/<[^>]*>/g, '').trim();
    return cleanText.length > maxLength ? cleanText.substring(0, maxLength - 3) + '...' : cleanText;
  }
}

// Generate personalized recommendation using Vertex AI
export async function generateRecommendationWithVertexAI(gameName, gameGenres, gameTags, userProfile) {
  if (!model) {
    const m = initializeVertexAI();
    if (!m) {
      return `"${gameName}" offers gameplay elements that may appeal to you based on your gaming history.`;
    }
  }

  try {
    const prompt = `Explain why "${gameName}" (Genres: ${gameGenres?.join(', ') || 'N/A'}, Tags: ${gameTags?.slice(0, 5).join(', ') || 'N/A'}) would be a good match for a user. ${userProfile || ''}Provide a brief, personalized explanation (2-3 sentences).`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.warn('[VERTEX AI] Recommendation generation failed:', error.message);
    return `"${gameName}" offers gameplay elements that may appeal to you based on your gaming history.`;
  }
}

// Initialize on module load
initializeVertexAI();


