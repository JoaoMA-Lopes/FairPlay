# IndieLens

**Personalized Game Discovery Powered by Steam Data and AI**

IndieLens is a sophisticated game recommendation platform that uses your Steam gaming history to create personalized, engagement-aware ratings for indie games. Built on LiquidMetal AI's Raindrop Platform with Vultr services for scalable AI workloads.

![IndieLens Screenshot](https://via.placeholder.com/1200x600?text=IndieLens+Interface)

## 🎮 Features

### Core Functionality
- **Steam Library Integration**: Automatically ingests your Steam library via friend code
- **Personalized Weighting System**: Ratings are weighted based on your gaming profile
- **Genre & Tag Browsing**: Filter thousands of indie games by genre and tags
- **Game Detail Pages**: View comprehensive game information with Steam data
- **Rating & Review System**: Submit weighted ratings with optional text reviews
- **Developer Analytics**: See detailed breakdowns of user ratings with hours, achievements, and weighting factors

### AI-Enhanced Features
- **Smart Summarization**: AI-powered condensation of long game descriptions
- **AI Recommendations**: Get personalized explanations for why games match your profile
- **Developer Analytics**: AI-driven insights into player engagement patterns

## 🧮 The Weighting Algorithm

Your raw 0-100 rating is transformed using:

```
Weight = ProfileMatch × Engagement × SoftPenaltyAPH
```

### Profile Match
Measures game similarity to your library using:
- Tag similarity (Jaccard distance)
- Genre similarity (Jaccard distance)
- Developer match

### Engagement
Combines playtime and achievement completion:
- Non-linear hours weighting
- Achievement completion percentage

### Soft Penalty (APH)
Compares achievements-per-hour to similarity-weighted baseline from your similar games, gently down-weighting extreme outliers.

## 🛠️ Technology Stack

- **Backend**: C++17, MySQL X DevAPI, libcurl, nlohmann/json
- **Platform**: LiquidMetal AI Raindrop Platform (SmartBuckets, SmartSQL, SmartMemory, SmartInference)
- **Bridge**: Node.js Express server
- **Frontend**: React + Viteimage.png
- **Database**: MySQL (migrating to Raindrop SmartSQL)
- **Infrastructure**: Vultr services for AI workloads
- **APIs**: Steam Web API, Steam Store API, Raindrop MCP Server

## 🚀 Quick Start

### Prerequisites
- MySQL 8.0+ (or Raindrop SmartSQL)
- Node.js 18+
- Visual Studio 2019+ (for C++ backend)
- Steam API Key
- Raindrop Platform account
- Vultr account (for AI workloads)

### Installation

1. **Clone the repository**:
```bash
git clone https://github.com/yourusername/indielens.git
cd indielens
```

2. **Database Setup**:
```bash
mysql -u root -p < db/schema.sql
```

3. **Configure Backend**:
```bash
cd cpp
cp config.example.json config.json
# Edit config.json with your MySQL credentials and Steam API key
```

4. **Build C++ Backend**:
- Open `cpp/ConsoleApplication1/ConsoleApplication1.sln` in Visual Studio
- Build in Release mode (x64)

5. **Setup Node.js Bridge**:
```bash
cd web/server
npm install
```

6. **Setup Frontend**:
```bash
cd ../ui
npm install
```

7. **Run Application**:
```bash
# Terminal 1: Start bridge server
cd web/server
npm start

# Terminal 2: Start frontend
cd web/ui
npm run dev
```

8. **Access Application**:
- Open http://localhost:5173 in your browser
- Configure Raindrop MCP Server connection

## 📋 APIs Used

### Raindrop Platform Components
1. **SmartBuckets**: Scalable storage for game data and user libraries
2. **SmartSQL**: Database operations with intelligent query optimization
3. **SmartMemory**: Caching and fast retrieval of game metadata
4. **SmartInference**: AI-powered game recommendations and summaries
5. **Raindrop MCP Server**: Model Context Protocol integration

### Vultr Services
- AI Inference endpoints for real-time recommendations
- Compute resources for backend processing

### External APIs
- Steam Web API (game details, user library, achievements)
- Steam Store API (descriptions, pricing)

## 📊 Database Schema

See [db/schema.sql](db/schema.sql) for complete schema.

Key tables:
- `games`: Game metadata
- `users`: User profiles
- `user_games`: User ownership and playtime
- `user_ratings`: User ratings with weighting breakdown
- `user_accounts`: Authentication

## 🎯 Use Cases

**For Gamers:**
- Discover indie games tailored to your taste
- See personalized scores based on your gaming profile
- Get AI-powered explanations for recommendations

**For Developers:**
- Track engagement-weighted ratings
- Understand audience preferences
- Analytics on game performance

## 🔒 Privacy

IndieLens is designed with privacy in mind:
- User data stored securely in Raindrop SmartBuckets
- AI processing via Raindrop's privacy-respecting infrastructure
- Steam data handled according to privacy best practices

## 📝 License

MIT License - see [LICENSE](LICENSE) file

## 🤝 Contributing

Contributions welcome! Please read our contributing guidelines first.

## 📧 Contact

For questions or support, open an issue on GitHub.

## 🔗 Links

- [Documentation](https://github.com/yourusername/indielens/wiki)
- [LiquidMetal AI Raindrop Platform](https://liquidmetal.ai)
- [Migration Plan](LIQUIDMETAL_MIGRATION.md)

---

Built for The AI Champion Ship Hackathon 2025
