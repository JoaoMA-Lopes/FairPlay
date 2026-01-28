# IndieLens - Hackathon Submission Package

## Quick Links
- **Live Site**: http://161.35.133.125
- **GitHub Repository**: https://github.com/JoaoMA-Lopes/indielens
- **Branch**: liquidmetal-2025

## Project Overview

IndieLens is a sophisticated game recommendation platform that uses Steam gaming history to create personalized, engagement-aware ratings for indie games. Unlike traditional rating systems like Metacritic and IGN that aggregate critic reviews, IndieLens weights ratings based on:

1. **Profile Match**: How well a game matches your gaming history (genres, tags, developers)
2. **Engagement**: Your playtime and achievement completion (200h+100% = 10x weight of 2h+1%)
3. **Anti-Manipulation**: Soft penalty for unusual achievement patterns

## Technology Stack

- **Backend**: C++17 (mathematical calculations), Node.js Express (API bridge)
- **Frontend**: React + Vite
- **Database**: MySQL 8.0+
- **APIs**: Steam Web API, Raindrop SmartInference, Vultr AI Inference
- **Infrastructure**: Self-hosted on Ubuntu 22.04

## Services Used

### Raindrop Platform
- **SmartInference**: Game description summarization and personalized recommendations (implemented with fallback)

### Vultr
- **AI Inference**: Natural language explanations of weight calculations (implemented with fallback)

### Other External Services
- **Steam Web API**: Essential for accessing user game libraries, playtime, and achievements
- **MySQL**: Database for game data, user libraries, and ratings

## Key Features

1. **Steam Library Integration**: Automatic ingestion via friend code
2. **Weighted Rating System**: Mathematical rigor ensures fairness
3. **AI-Powered Features**: Summarization and recommendations
4. **Developer Analytics**: Detailed breakdowns showing rating contributions
5. **Browse & Search**: Filter thousands of games by genre, tags, and search queries

## How to Test

1. **Visit the site**: http://161.35.133.125
2. **Browse games**: Use genre filters or search bar
3. **View game details**: Click on any game to see scores and descriptions
4. **Try summarization**: Click "Summarize (SmartInference)" buttons (uses fallback if APIs not configured)
5. **Try recommendations**: Log in and use "Explain Match (SmartInference)"

## Notes

- Raindrop and Vultr APIs are implemented with graceful fallbacks
- System works fully without API keys (uses intelligent fallbacks)
- All code is in the GitHub repository
- See `SERVICES_USED.md` for detailed service documentation

## Contact

GitHub: https://github.com/JoaoMA-Lopes/indielens










