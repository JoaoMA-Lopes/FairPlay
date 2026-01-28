# IndieLens - Chrome Built-in AI Hackathon 2025 Submission

## Inspiration

I was frustrated by how difficult it is to discover quality indie games on Steam. With 99% of games released being indie, and most never gaining visibility, both players and developers lose out. Traditional rating systems like Metacritic rely on paid critics who work under deadlines and often show bias toward established publishers. Indie games either get buried or developers are forced to spend massive amounts on marketing with uncertain returns.

I realized the problem isn't the games—it's the discovery system. What if we could create a rating system where the opinions of genuinely engaged players mattered more? Where someone who's played 100+ hours of similar indie games gets more weight than someone who just picked it up? That insight led to IndieLens.

## What it does

IndieLens is a personalized game recommendation platform that uses your Steam gaming history to create engagement-aware ratings for indie games. When you rate a game, three factors determine how much your opinion counts toward the overall score:

**Profile Match** measures how similar the game is to your library using tag/genre similarity and developer familiarity. **Engagement** combines your playtime and achievement completion—recognizing that 200 hours with 95% achievements shows genuine depth of experience. **Soft Penalty** compares your achievements-per-hour to your baseline from similar games, gently preventing manipulation while respecting different play styles.

This means games get scores that reflect the opinions of people who actually understand and play them, not just marketing buzz. For developers, it's a data-driven marketing tool: a high IndieLens score proves genuine player engagement, not just ad spend.

The platform includes browsing by genre and tags, detailed game pages with Steam data, rating and review submission, and a developer analytics dashboard showing exactly which players contribute most to your score and why.

## How we built it

The backend is C++17, handling complex mathematical calculations for the weighting algorithm. It uses libcurl and nlohmann/json to integrate with Steam's Web API, fetching game details, user libraries, and achievement data. All of this gets stored in MySQL using the X DevAPI.

The frontend is React with Vite, designed to look clean and professional. I wanted something that felt like Metacritic but worked entirely differently under the hood. The Node.js Express bridge connects the two, running C++ CLI processes and aggregating scores in real-time.

For the hackathon requirement, I integrated Chrome's Built-in AI APIs. The Proofreader API corrects grammar in user reviews client-side. The Summarizer API condenses long Steam descriptions for quick scanning. The Prompt API generates personalized explanations of why games match your profile, including the mathematical details behind the weighting. The Translator API enables multi-language support.

All AI processing happens on-device—your privacy is protected, and everything works offline once enabled.

## Challenges we ran into

The biggest challenge was making the weighting algorithm feel fair. Early versions either gave too much power to extreme players or didn't differentiate enough. Finding the right balance between recognizing expertise and preventing manipulation took a lot of iteration.

Integrating C++ with a web frontend wasn't straightforward. I had to build a bridge server that could reliably spawn C++ processes, parse their output, handle timeouts, and aggregate scores in real-time without hanging the UI.

With Chrome's AI integration, the APIs weren't always immediately available even with flags enabled. I learned to build graceful fallbacks and user-friendly messaging, and discovered that enabling all the flags wasn't enough—Chrome needed time to download foundational models, and sometimes required explicit enrollment in early access programs.

Database schema design was tricky too. I needed to track user games, achievements, ratings, weighting breakdowns, and aggregate scores efficiently while allowing fast queries for browsing and filtering.

## Accomplishments that we're proud of

The weighting algorithm itself—taking complex mathematical concepts around Jaccard similarity, engagement weighting, and soft penalties and making them feel natural and fair. Seeing how the system differentiates between players with 15 hours vs. 300 hours validates the core idea.

Successfully integrating four Chrome Built-in AI APIs into a real application, not just demo code. Each API serves a genuine purpose: grammar checking for reviews, summarization for long descriptions, personalized game explanations, and translation support.

Building a full-stack application that actually works end-to-end. From C++ mathematical calculations, through database storage, Node.js bridging, to a polished React frontend—everything connects seamlessly.

The developer analytics dashboard, showing rating breakdowns with hours, achievements, and weighting factors, feels like a genuinely useful tool that indie developers could use for marketing.

Creating a submission that meets all hackathon requirements while building something I would actually want to use myself.

## What we learned

The importance of transparency in rating systems. When users understand why their opinion matters (or doesn't), they trust the system more. That's why showing the weighting breakdown on each rating was crucial.

Integration complexity in modern web development. Connecting C++ to a React app requires careful architecture—async handling, error boundaries, timeout management. It's not just about making APIs work, it's about making them work reliably.

Chrome's Built-in AI APIs are powerful but require patience. Getting them running locally involved understanding flag interactions, model downloads, and enrollment programs. The APIs themselves work beautifully once enabled, though.

Data presentation matters as much as data collection. A sophisticated algorithm is useless if users can't understand what it means. The weighting breakdown visualization was as important as the math behind it.

Real data beats perfect data. Using authentic Steam API responses, even if the exact numbers fluctuate, makes the demo feel genuine. Building the system to handle variability from day one was the right approach.

## What's next for IndieLens

Full production deployment. Move from local MySQL to a cloud database, deploy the C++ backend as a proper service, add caching layers for Steam API calls, and scale to handle millions of games and users.

Advanced analytics for developers. Timeline views of score evolution, demographic breakdowns of high-weight players, A/B testing insights for game features, exportable reports for investor pitches or marketing materials.

Social features. Compare your profile to friends, see which games your gaming crew recommends for you specifically, form interest-based communities around genres or developers.

Machine learning enhancements. Use historical rating patterns to suggest games you'd love but haven't heard of, identify emerging indie trends before they go viral, predict which new releases will resonate with your profile.

Mobile app. Bring IndieLens to iOS and Android with gesture-based browsing, push notifications for games matching your profile, offline rating sync, and augmented reality features for viewing game stats while browsing physical stores.

Partnerships with indie developers and stores. Direct integration with Steam wishlists, promotional campaigns for games matching specific profiles, revenue sharing models for developers who want to boost visibility.

Ultimately, I want IndieLens to become the standard platform for indie game discovery—where great games surface based on merit and engagement, not marketing budgets. Where developers have data to prove their game's worth. Where players find their next favorite game that they never would have discovered otherwise.























