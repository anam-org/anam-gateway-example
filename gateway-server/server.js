import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const port = parseInt(process.env.PORT || '3001', 10);

// Enable CORS for all origins in development
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// HTTP Proxy Handler - handles all API requests
app.all('/*', async (req, res) => {
  try {
    const targetUrl = req.headers['x-anam-target-url'];
    if (!targetUrl) {
      return res.status(400).json({ error: 'Missing X-Anam-Target-Url header' });
    }

    console.log('HTTP Proxy - forwarding to:', targetUrl);

    const headers = { 'Content-Type': 'application/json' };
    if (req.headers['authorization']) {
      headers['Authorization'] = req.headers['authorization'];
    }

    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });

    const data = await response.text();
    res.status(response.status)
       .set('Content-Type', response.headers.get('content-type') || 'application/json')
       .send(data);

  } catch (error) {
    console.error('HTTP Proxy error:', error);
    res.status(500).json({ error: 'Proxy server error', details: error.message });
  }
});

// Create HTTP server
const server = createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ noServer: true });

// Handle WebSocket upgrade requests
server.on('upgrade', async (request, socket, head) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const { searchParams } = url;

  const targetUrl = searchParams.get('target_url');
  if (!targetUrl) {
    console.error('WebSocket proxy - missing target_url parameter');
    socket.destroy();
    return;
  }

  console.log('WebSocket proxy - connecting to target:', targetUrl);

  // Connect to target before accepting client connection
  const targetWs = new WebSocket(targetUrl);

  // Wait for target to connect or fail
  await new Promise((resolve, reject) => {
    targetWs.on('open', () => {
      console.log('WebSocket proxy - target connected');
      resolve();
    });
    targetWs.on('error', (error) => {
      console.error('WebSocket proxy - target connection failed:', error);
      reject(error);
    });
  }).catch(() => {
    socket.destroy();
    return;
  });

  // Now that target is connected, accept the client connection
  wss.handleUpgrade(request, socket, head, (ws) => {
    ws.binaryType = 'nodebuffer';
    console.log('WebSocket proxy - client connected');

    // Forward messages from client to target
    ws.on('message', (data) => {
      const message = Buffer.isBuffer(data) ? data.toString('utf8') : data;
      if (targetWs.readyState === WebSocket.OPEN) {
        targetWs.send(message);
      }
    });

    // Forward messages from target to client
    targetWs.on('message', (data) => {
      const message = Buffer.isBuffer(data) ? data.toString('utf8') : data;
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });

    // Handle errors
    targetWs.on('error', (error) => {
      console.error('WebSocket proxy - target error:', error);
      if (ws.readyState === WebSocket.OPEN) {
        ws.close(1011, 'Target connection error');
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket proxy - client error:', error);
      if (targetWs.readyState === WebSocket.OPEN) {
        targetWs.close(1011, 'Client error');
      }
    });

    // Handle disconnections
    targetWs.on('close', () => {
      console.log('WebSocket proxy - target closed');
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    });

    ws.on('close', () => {
      console.log('WebSocket proxy - client closed');
      if (targetWs.readyState === WebSocket.OPEN) {
        targetWs.close();
      }
    });
  });
});

server.listen(port, () => {
  console.log(`> API Gateway server ready on http://localhost:${port}`);
  console.log(`> HTTP endpoint: http://localhost:${port}/*`);
  console.log(`> WebSocket endpoint: ws://localhost:${port}/ws`);
});
