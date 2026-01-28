## IndieLens Web

Two parts:

- Bridge server (Node/Express) that spawns the C++ CLI
- React UI (Vite)

Prereqs: Build the Visual Studio C++ project so the executable exists. Update `steamApiKey` and DB creds in `cpp/config.json`.

Bridge:

1. cd `web/server`
2. `npm i`
3. Ensure env `INDIELENS_EXE` points to the built exe (or adjust default path in `server.js`)
4. `npm start` (defaults to http://localhost:5179)

UI:

1. cd `web/ui`
2. `npm i`
3. `npm run dev` (defaults to http://localhost:5173)
4. The UI calls the bridge at `http://localhost:5179`. To change, set `VITE_API_BASE`.

Endpoints (bridge):

- POST /ingest { steamId }
- POST /rate { steamId, appid, rating }
