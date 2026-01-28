import { WebSocketServer } from 'ws';
import http from 'http';

let wss = null;
let server = null;
const clients = new Set();

// Initialize WebSocket server
export function initializeWebSocketServer(httpServer) {
  if (wss) {
    console.log('[WEBSOCKET] Already initialized');
    return wss;
  }

  server = httpServer;
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws, req) => {
    clients.add(ws);
    console.log(`[WEBSOCKET] Client connected. Total clients: ${clients.size}`);

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to IndieLens real-time updates',
    }));

    ws.on('close', () => {
      clients.delete(ws);
      console.log(`[WEBSOCKET] Client disconnected. Total clients: ${clients.size}`);
    });

    ws.on('error', (error) => {
      console.error('[WEBSOCKET] Client error:', error.message);
      clients.delete(ws);
    });

    // Handle ping/pong for keepalive
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch (e) {
        // Ignore invalid messages
      }
    });
  });

  console.log('[WEBSOCKET] WebSocket server initialized');
  return wss;
}

// Broadcast score update to all connected clients
export async function broadcastScoreUpdate(updateData) {
  if (!wss || clients.size === 0) {
    return;
  }

  const message = JSON.stringify({
    type: 'score-update',
    data: {
      appid: updateData.appid,
      gameName: updateData.gameName,
      newScore: updateData.newScore,
      ratingCount: updateData.ratingCount,
      aiInsight: updateData.aiInsight,
      timestamp: new Date().toISOString(),
    },
  });

  let sentCount = 0;
  const deadClients = [];

  clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      try {
        client.send(message);
        sentCount++;
      } catch (error) {
        console.error('[WEBSOCKET] Error sending to client:', error.message);
        deadClients.push(client);
      }
    } else {
      deadClients.push(client);
    }
  });

  // Remove dead clients
  deadClients.forEach((client) => {
    clients.delete(client);
  });

  if (sentCount > 0) {
    console.log(`[WEBSOCKET] Broadcast score update to ${sentCount} client(s): appid=${updateData.appid}, score=${updateData.newScore}`);
  }
}

// Broadcast custom message to all clients
export function broadcastMessage(type, data) {
  if (!wss || clients.size === 0) {
    return;
  }

  const message = JSON.stringify({
    type,
    data,
    timestamp: new Date().toISOString(),
  });

  const deadClients = [];
  clients.forEach((client) => {
    if (client.readyState === 1) {
      try {
        client.send(message);
      } catch (error) {
        deadClients.push(client);
      }
    } else {
      deadClients.push(client);
    }
  });

  deadClients.forEach((client) => {
    clients.delete(client);
  });
}

// Get number of connected clients
export function getConnectedClientsCount() {
  return clients.size;
}



