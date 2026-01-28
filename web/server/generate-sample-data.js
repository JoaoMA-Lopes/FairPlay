import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { streamRatingToConfluent } from './confluent-producer.js';

dotenv.config();

// Sample games with realistic data
const SAMPLE_GAMES = [
  { appid: 311690, name: 'Enter the Gungeon', genre: 'Action', tags: ['rogue-like', 'bullet-hell', 'indie'] },
  { appid: 413150, name: 'Stardew Valley', genre: 'Simulation', tags: ['farming', 'indie', 'relaxing'] },
  { appid: 271590, name: 'Grand Theft Auto V', genre: 'Action', tags: ['open-world', 'crime', 'multiplayer'] },
  { appid: 730, name: 'Counter-Strike: Global Offensive', genre: 'Action', tags: ['fps', 'competitive', 'multiplayer'] },
  { appid: 1174180, name: 'Red Dead Redemption 2', genre: 'Action', tags: ['open-world', 'western', 'story-rich'] },
  { appid: 1091500, name: 'Cyberpunk 2077', genre: 'RPG', tags: ['sci-fi', 'open-world', 'story-rich'] },
  { appid: 1245620, name: 'ELDEN RING', genre: 'Action', tags: ['souls-like', 'difficult', 'open-world'] },
  { appid: 1599340, name: 'Lethal Company', genre: 'Action', tags: ['horror', 'co-op', 'indie'] },
  { appid: 1086940, name: 'Baldur\'s Gate 3', genre: 'RPG', tags: ['rpg', 'story-rich', 'turn-based'] },
  { appid: 440, name: 'Team Fortress 2', genre: 'Action', tags: ['fps', 'multiplayer', 'free-to-play'] },
];

// Sample users (Steam IDs)
const SAMPLE_USERS = [
  '76561199104831211', // Your actual Steam ID
  '76561198000000001',
  '76561198000000002',
  '76561198000000003',
  '76561198000000004',
  '76561198000000005',
];

// Generate realistic ratings based on game quality
function generateRating(game) {
  // Base rating on game popularity/quality
  const baseRatings = {
    311690: 85,  // Enter the Gungeon - great indie game
    413150: 95,  // Stardew Valley - beloved
    271590: 90,  // GTA V - popular
    730: 88,     // CS:GO - competitive
    1174180: 92, // RDR2 - acclaimed
    1091500: 75, // Cyberpunk - mixed
    1245620: 95, // Elden Ring - GOTY
    1599340: 90, // Lethal Company - viral
    1086940: 98, // BG3 - GOTY
    440: 85,     // TF2 - classic
  };

  const baseRating = baseRatings[game.appid] || 80;
  
  // Add some variance (±10 points)
  const variance = Math.floor(Math.random() * 21) - 10;
  const rating = Math.max(0, Math.min(100, baseRating + variance));
  
  return rating;
  }
  
// Generate realistic weight based on engagement
function generateWeight(rating) {
  // Higher ratings tend to have higher engagement
  const baseEngagement = 0.7 + (rating / 100) * 0.25;
  const variance = (Math.random() - 0.5) * 0.1;
  return Math.max(0.5, Math.min(1.0, baseEngagement + variance));
}

// Get database connection pool (reuse existing pool if available)
let dbPool = null;

function getDbPool() {
  if (!dbPool) {
    dbPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'indielens',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return dbPool;
}

// Generate and insert sample ratings
async function generateSampleRatings(count = 20, delayMs = 2000) {
  console.log(`\n🎮 Generating ${count} sample ratings...\n`);
  
  const pool = getDbPool();
  
  let generated = 0;
  const errors = [];
  
  for (let i = 0; i < count; i++) {
    try {
      // Pick random game and user
      const game = SAMPLE_GAMES[Math.floor(Math.random() * SAMPLE_GAMES.length)];
      const steamId = SAMPLE_USERS[Math.floor(Math.random() * SAMPLE_USERS.length)];
      
      // Generate rating data
      const rating = generateRating(game);
      const weight = generateWeight(rating);
      const profileMatch = 0.9 + Math.random() * 0.1; // 0.9-1.0
      const engagement = weight;
      const penaltyAPH = 1.0; // No penalty
      const weightedScore = rating * weight;
      
      // Insert into database (using steamid as BIGINT)
      const [result] = await pool.execute(
        `INSERT INTO user_ratings 
         (steamid, appid, rating, weight, profile_match, engagement, penalty_aph, weighted_score, review_text, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE 
           rating = VALUES(rating),
           weight = VALUES(weight),
           profile_match = VALUES(profile_match),
           engagement = VALUES(engagement),
           penalty_aph = VALUES(penalty_aph),
           weighted_score = VALUES(weighted_score),
           review_text = VALUES(review_text),
           created_at = NOW()`,
        [steamId, game.appid, rating, weight, profileMatch, engagement, penaltyAPH, weightedScore, null]
      );
      
      // Stream to Confluent
      const ratingData = {
        steamId,
        appid: game.appid,
        rating,
        weight,
        profileMatch,
        engagement,
        penaltyAPH,
        weightedScore,
        reviewText: null,
        timestamp: new Date().toISOString(),
        gameName: game.name,
      };
      
      try {
        await streamRatingToConfluent(ratingData);
      } catch (confluentError) {
        // Confluent might not be configured, that's okay
        console.warn(`⚠️  Could not stream to Confluent: ${confluentError.message}`);
      }
      
      generated++;
      console.log(`✅ [${generated}/${count}] ${steamId.slice(-8)} rated "${game.name}" (${game.appid}) with ${rating}/100 (weight: ${(weight * 100).toFixed(1)}%)`);
      
      // Wait before next rating (to simulate real-time behavior)
      if (i < count - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
      
    } catch (error) {
      errors.push({ index: i, error: error.message });
      console.error(`❌ Error generating rating ${i + 1}:`, error.message);
      }
    }

  console.log(`\n✨ Generated ${generated} ratings successfully!`);
  if (errors.length > 0) {
    console.log(`⚠️  ${errors.length} errors occurred`);
  }
  
  return { generated, errors };
      }

// Generate predictions/insights using Vertex AI (if configured)
async function generatePredictions() {
  console.log('\n🤖 Generating AI predictions...\n');
  
  // This would use Vertex AI to generate insights
  // For now, we'll just show the structure
  console.log('Note: AI predictions require Vertex AI to be configured.');
  console.log('Once configured, this will generate:');
  console.log('  - Score trend predictions');
  console.log('  - Game recommendation insights');
  console.log('  - User preference analysis');
  console.log('  - Market trend analysis\n');
}

// Main function
async function main() {
  const args = process.argv.slice(2);
  const count = parseInt(args[0]) || 20;
  const delay = parseInt(args[1]) || 2000;
  
  console.log('🚀 IndieLens Sample Data Generator');
  console.log('=====================================\n');
  
  try {
    // Generate sample ratings
    await generateSampleRatings(count, delay);
    
    // Generate predictions (if AI is configured)
    // await generatePredictions();
    
    console.log('\n✅ Sample data generation complete!');
    console.log('\nNext steps:');
    console.log('  1. Check Confluent Cloud → Topics → user-ratings');
    console.log('  2. Check server logs for consumer processing');
    console.log('  3. View ratings on your IndieLens website');
    console.log('  4. Test real-time updates in browser\n');
    
  } catch (error) {
    console.error('\n❌ Error:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
main();
}

export { generateSampleRatings, generatePredictions };
