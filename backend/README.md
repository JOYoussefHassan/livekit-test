# LiveKit Backend Server

A Node.js TypeScript backend server for managing LiveKit rooms, participants, tracks, and live streaming with real-time updates.

## Features

- **Room Management**: Create, join, leave, and delete rooms
- **Participant Management**: Handle different roles (Host, Moderator, Presenter, Attendee)
- **Live Streaming**: Start/stop live streaming with platform integration
- **Real-time Updates**: WebSocket support for live stream status
- **SOLID Principles**: Clean architecture with separation of concerns
- **TypeScript**: Full type safety and modern JavaScript features

## Architecture

```
src/
├── controllers/     # Request handlers (Controller layer)
├── services/       # Business logic (Service layer)
├── models/         # Data models (Domain layer)
├── routes/         # API route definitions
├── interfaces/     # TypeScript interfaces
├── utils/          # Utility functions
├── app.ts          # Express application setup
└── index.ts        # Application entry point
```

## Prerequisites

- Node.js 18+ 
- LiveKit Server running locally or hosted
- LiveKit CLI installed and configured

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```

4. Configure your `.env` file with LiveKit credentials:
   ```
   LIVEKIT_API_KEY=your_livekit_api_key
   LIVEKIT_API_SECRET=your_livekit_api_secret
   LIVEKIT_WS_URL=ws://localhost:7880
   ```

## Usage

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

### Testing
```bash
npm test
```

## API Endpoints

### Rooms
- `POST /api/rooms` - Create a new room
- `GET /api/rooms/:roomId` - Get room details
- `POST /api/rooms/:roomId/join` - Join a room
- `DELETE /api/rooms/:roomId/participants/:participantId` - Leave a room
- `DELETE /api/rooms/:roomId` - Delete a room

### Streaming
- `POST /api/streams/start` - Start live streaming
- `POST /api/streams/stop` - Stop live streaming
- `GET /api/streams/:roomId/status` - Get stream status
- `GET /api/streams/:roomId/active` - Check if stream is active

### WebSocket Events
- `join-room` - Join a room for real-time updates
- `leave-room` - Leave a room
- `stream-started` - Broadcast stream start
- `stream-stopped` - Broadcast stream stop
- `stream-status-changed` - Stream status updates

## Participant Roles & Permissions

### Host
- Can stream
- Can stop stream
- Can manage participants
- Can share screen
- Can mute others

### Moderator
- Can stream
- Can stop stream
- Can manage participants
- Can share screen
- Can mute others

### Presenter
- Can stream
- Cannot stop stream
- Cannot manage participants
- Can share screen
- Cannot mute others

### Attendee
- Cannot stream
- Cannot stop stream
- Cannot manage participants
- Cannot share screen
- Cannot mute others

## Live Stream Features

- **Live Indicator**: Real-time status updates
- **Timer**: Track stream duration
- **Platform Integration**: Support for YouTube, Facebook, RTMP
- **Permission-based Control**: Role-based stream management
- **Instant Updates**: WebSocket-powered status changes

## Environment Variables

```env
NODE_ENV=development
PORT=3001
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_WS_URL=ws://localhost:7880
CORS_ORIGIN=http://localhost:3000
MAX_STREAM_DURATION=7200000
STREAM_PLATFORMS=youtube,facebook,rtmp
```

## Development Notes

- The server uses SOLID principles for maintainable code
- Services are dependency-injected for testability
- WebSocket integration provides real-time updates
- Full TypeScript support with strict type checking
- Express.js for RESTful API endpoints
- Socket.IO for real-time communication
