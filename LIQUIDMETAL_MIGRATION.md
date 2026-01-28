# IndieLens Migration Plan: LiquidMetal AI Raindrop Platform

## Overview

This document outlines the migration of IndieLens from a traditional MySQL/Node.js stack to LiquidMetal AI's Raindrop Platform, as required for The AI Champion Ship Hackathon 2025.

## Current Architecture

- **Backend**: C++17 CLI application (mathematical calculations)
- **Database**: MySQL (game data, user libraries, ratings)
- **Bridge**: Node.js Express server (spawns C++ processes, aggregates scores)
- **Frontend**: React + Vite (Metacritic-style UI)

## Target Architecture (Raindrop Platform)

### Core Requirements
1. ✅ Built on Raindrop Platform via Raindrop MCP Server
2. ✅ Use AI coding assistant (Claude Code or Gemini CLI) to build on Raindrop
3. ✅ Integrate at least one Vultr service
4. ✅ Use Raindrop Smart Components (SmartBuckets, SmartSQL, SmartMemory, SmartInference)

### Migration Strategy

#### Phase 1: Raindrop Platform Setup (Days 1-5)
- [ ] Register for Raindrop Platform account
- [ ] Set up Raindrop MCP Server connection
- [ ] Configure development environment
- [ ] Claim LiquidMetal AI credits ($500 Raindrop credits)
- [ ] Claim Vultr credits ($500)

#### Phase 2: Database Migration to SmartSQL (Days 6-12)
**Current State**: MySQL with tables:
- `games` (game metadata)
- `users` (user profiles)
- `user_games` (ownership, playtime)
- `user_ratings` (ratings with weighting breakdown)
- `user_accounts` (authentication)
- `game_tags`, `game_genres` (categorization)

**Target**: Migrate to Raindrop SmartSQL
- [ ] Map MySQL schema to SmartSQL schema
- [ ] Create migration scripts
- [ ] Set up SmartSQL buckets for:
  - Game metadata
  - User libraries
  - Ratings and reviews
  - Analytics data

#### Phase 3: SmartBuckets Integration (Days 13-18)
- [ ] Store game metadata in SmartBuckets
  - Game images
  - Descriptions
  - Developer/publisher info
- [ ] Store user library data
- [ ] Implement caching layer using SmartBuckets

#### Phase 4: SmartMemory for Caching (Days 19-22)
- [ ] Cache frequently accessed game data
- [ ] Cache user profiles
- [ ] Cache aggregate scores
- [ ] Optimize query performance with SmartMemory

#### Phase 5: SmartInference for AI Features (Days 23-28)
**Replace Chrome AI APIs with Raindrop SmartInference:**

Current Chrome AI Features:
- Grammar checking (Proofreader API)
- Game description summarization (Summarizer API)
- Personalized recommendations (Prompt API)
- Translation (Translator API)

**New Raindrop SmartInference Features:**
- [ ] AI-powered game description summarization
- [ ] Personalized game recommendation explanations
- [ ] Intelligent weighting breakdown explanations
- [ ] Natural language queries ("Find games like X")
- [ ] Developer analytics insights

#### Phase 6: Vultr Integration (Days 29-32)
**Required**: At least one Vultr service integration

Options:
- [ ] **Vultr AI Inference Endpoints**: Host AI models for game recommendations
- [ ] **Vultr Compute**: Run C++ backend calculations at scale
- [ ] **Vultr Object Storage**: Backup for game images and metadata
- [ ] **Vultr Load Balancer**: Handle traffic spikes during game launches

**Recommended**: Vultr AI Inference Endpoints for real-time recommendations

#### Phase 7: MCP Server Integration (Days 33-35)
- [ ] Set up Raindrop MCP Server connection
- [ ] Migrate C++ backend to interact with Raindrop via MCP
- [ ] Use MCP for:
  - Game data queries
  - User library ingestion
  - Rating calculations
  - Score aggregation

#### Phase 8: Frontend Updates (Days 36-37)
- [ ] Update API calls to use Raindrop endpoints
- [ ] Remove Chrome AI API references from UI
- [ ] Add Raindrop-powered features to UI
- [ ] Update error handling for Raindrop
- [ ] Test end-to-end functionality

## Technical Implementation Details

### SmartSQL Schema Design
```sql
-- Games Bucket
CREATE BUCKET games (
  appid INT PRIMARY KEY,
  name VARCHAR(255),
  developer VARCHAR(255),
  publisher VARCHAR(255),
  short_description TEXT,
  detailed_description TEXT,
  header_image_url VARCHAR(512),
  price_data JSON
);

-- User Games Bucket
CREATE BUCKET user_games (
  steamid BIGINT,
  appid INT,
  playtime_forever INT,
  last_played TIMESTAMP,
  achievements_unlocked INT,
  PRIMARY KEY (steamid, appid)
);

-- Ratings Bucket
CREATE BUCKET user_ratings (
  steamid BIGINT,
  appid INT,
  rating INT,
  review_text TEXT,
  weight DECIMAL(10,4),
  weighted_score DECIMAL(10,2),
  profile_match DECIMAL(5,4),
  engagement DECIMAL(5,4),
  achievement_penalty DECIMAL(5,4),
  created_at TIMESTAMP,
  PRIMARY KEY (steamid, appid)
);
```

### Vultr AI Inference Integration
```javascript
// Example: Use Vultr for game recommendation inference
async function getAIGameRecommendation(userProfile, game) {
  const response = await fetch('https://api.vultr.com/v2/ai/inference', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${VULTR_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'recommendation-engine',
      prompt: `Explain why ${game.name} matches user profile: ${JSON.stringify(userProfile)}`
    })
  });
  return response.json();
}
```

### SmartInference Usage
```javascript
// Use Raindrop SmartInference for game summaries
import { SmartInference } from '@raindrop/smart-inference';

const inference = new SmartInference();
const summary = await inference.summarize(gameDescription, {
  maxLength: 200,
  language: 'en'
});
```

## Testing Checklist

- [ ] All database operations work with SmartSQL
- [ ] Game browsing and filtering works
- [ ] Rating submission works
- [ ] Weighting calculations work via MCP
- [ ] AI features work via SmartInference
- [ ] Vultr integration functioning
- [ ] User authentication works
- [ ] Developer analytics dashboard works
- [ ] Performance is acceptable (< 2s page loads)

## Deployment

1. Deploy Raindrop configuration
2. Set up Vultr services
3. Migrate production data
4. Update environment variables
5. Deploy frontend to Netlify (hackathon sponsor)
6. Test live deployment
7. Create demo video

## Documentation Updates Needed

- [ ] Update README.md (✅ Done)
- [ ] Update HACKATHON_PITCH.md
- [ ] Create setup guide for judges
- [ ] Document Raindrop MCP Server usage
- [ ] Document Vultr integration
- [ ] Update API documentation

## Timeline Summary

- **Days 1-5**: Platform setup
- **Days 6-12**: Database migration
- **Days 13-18**: SmartBuckets
- **Days 19-22**: SmartMemory
- **Days 23-28**: SmartInference
- **Days 29-32**: Vultr integration
- **Days 33-35**: MCP Server
- **Days 36-37**: Frontend polish + deployment

**Total**: 37 days (matches hackathon deadline: December 7, 2025)

## Resources

- [LiquidMetal AI Raindrop Platform Docs](https://liquidmetal.ai/docs)
- [Raindrop MCP Server Documentation](https://raindrop.ai/mcp)
- [Vultr AI Services](https://www.vultr.com/products/ai/)
- [Hackathon Discord](https://discord.gg/liquidmetal) (#ai-champion-ship channel)

---

**Status**: Planning phase ✅
**Next Step**: Register for Raindrop Platform and claim credits























