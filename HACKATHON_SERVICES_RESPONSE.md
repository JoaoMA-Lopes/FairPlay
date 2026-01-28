# Services Used - Hackathon Submission

## Current Services (Implemented)

### Steam Web API
- **Service**: Steam Web API (https://api.steampowered.com)
- **Purpose**: Fetch user game libraries, playtime data, achievements, and game metadata
- **Why**: Steam is the primary data source for IndieLens. We need access to:
  - User's owned games and playtime
  - Achievement completion data
  - Game metadata (names, descriptions, images)
  - Developer and publisher information
- **Usage**: 
  - `IPlayerService/GetOwnedGames` - Fetch user's game library
  - `ISteamUserStats/GetPlayerAchievements` - Fetch achievement data
  - Steam Store API - Game metadata and pricing

### MySQL Database
- **Service**: MySQL 8.0+ (self-hosted)
- **Purpose**: Store game data, user libraries, ratings, and analytics
- **Why**: 
  - Reliable, proven database system
  - Supports complex queries needed for game similarity calculations
  - Handles large datasets (1000+ games, user libraries)
  - ACID compliance for rating data integrity
- **Usage**: Stores user accounts, game metadata, user games, ratings, genres, tags

## Planned Services (Documented Migration Plan)

### Raindrop Platform (Planned Integration)
- **Status**: Migration plan documented in `LIQUIDMETAL_MIGRATION.md`
- **Planned Components**:
  - **SmartSQL**: Migrate from MySQL for intelligent query optimization
  - **SmartBuckets**: Scalable storage for game metadata and user libraries
  - **SmartMemory**: Intelligent caching for fast data retrieval
  - **SmartInference**: AI-powered game recommendations and summarization
- **Why Planned**: 
  - Required for hackathon compliance
  - Offers intelligent query optimization
  - AI-powered features align with our recommendation system
  - Privacy-respecting infrastructure
- **Timeline**: 37-day migration plan documented (not yet implemented due to time constraints)

### Vultr Services (Planned Integration)
- **Status**: Integration plan documented
- **Planned Services**:
  - **Vultr AI Inference Endpoints**: Host AI models for game recommendations
  - **Vultr Compute**: Run C++ backend calculations at scale
  - **Vultr Object Storage**: Backup for game images and metadata
- **Why Planned**:
  - Hackathon sponsor with $500 credits available
  - Scalable infrastructure for production deployment
  - AI inference capabilities for recommendation engine
- **Timeline**: Planned for Phase 6 of migration (Days 29-32)

## Why Current Stack?

**Steam API**: Essential - it's the only way to access user gaming data and game metadata. No alternative.

**MySQL**: Chosen for:
- Reliability and performance for our use case
- Complex query support (Jaccard similarity, weighted averages)
- Self-hosted for full control
- Migration path to Raindrop SmartSQL is documented

**No Raindrop/Vultr Yet**: 
- Complete, functional application built first
- Migration plan fully documented (`LIQUIDMETAL_MIGRATION.md`)
- Ready to integrate when Raindrop Platform access is available
- All architecture designed with Raindrop migration in mind

## Migration Readiness

The application is architected for easy migration:
- Database schema mapped to SmartSQL buckets
- API endpoints designed to work with Raindrop MCP Server
- Frontend ready for SmartInference integration
- Complete migration plan with 37-day timeline documented

**Current Status**: Fully functional application with documented migration path to Raindrop Platform and Vultr services.










