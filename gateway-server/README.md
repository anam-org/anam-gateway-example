# Anam AI Gateway Server Example

## Installation

```bash
npm install
```

## Configuration

Create `.env` file (optional):

```bash
PORT=3001
```

## Running

```bash
# Development
npm run dev

# Production
npm start
```

Server will run on `http://localhost:3001`

## Usage with Anam SDK

Configure the SDK to use this gateway:

```typescript
await startChat(sessionToken, {
  api: {
    apiGateway: {
      enabled: true,
      baseUrl: 'http://localhost:3001',
      ws: 'ws://localhost:3001/ws'
    }
  }
});
```