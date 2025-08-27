# LiveKit Video Conferencing with Live Streaming

A full-stack application built with Node.js/TypeScript backend and React frontend for video conferencing with live streaming capabilities. Features real-time live stream indicators following SOLID principles.

## 🚀 Features

### Live Stream Indicator (Core Feature)
- **Red "LIVE" Badge**: Prominent indicator with pulsing animation when streaming is active
- **Timer Display**: Shows streaming duration in MM:SS or HH:MM:SS format, updates every second
- **Platform Label**: Displays streaming platform (YouTube, Facebook, RTMP) with hover tooltip
- **Role-based Controls**: Stop stream button for authorized users (Host, Moderator)
- **Real-time Updates**: Instant status changes via WebSocket for all participants
- **Visibility**: All participants can see the live indicator, regardless of streaming permissions

### User Roles & Permissions
- **Host**: Full control - can stream, stop stream, manage participants
- **Moderator**: Stream control and participant management
- **Presenter**: Can stream but limited control permissions
- **Attendee**: View-only access to stream indicator and meeting

### Platform Integration
- **YouTube Live**: Direct streaming integration
- **Facebook Live**: Platform-specific streaming
- **Custom RTMP**: Custom streaming servers with URL and key configuration

## 🏗️ Architecture

```
livekit-test/
├── backend/                # Node.js + TypeScript backend
│   ├── src/
│   │   ├── controllers/    # Request handlers (SOLID: Single Responsibility)
│   │   ├── services/       # Business logic (SOLID: Dependency Inversion)
│   │   ├── models/         # Data models (SOLID: Open/Closed)
│   │   ├── routes/         # API route definitions
│   │   ├── interfaces/     # TypeScript interfaces (SOLID: Interface Segregation)
│   │   └── utils/          # Utility functions
│   ├── package.json
│   └── README.md
├── frontend/               # React + TypeScript frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # State management
│   │   ├── pages/          # Page components
│   │   ├── types/          # TypeScript interfaces
│   │   └── hooks/          # Custom React hooks
│   ├── package.json
│   └── README.md
└── README.md              # This file
```

## 🛠️ SOLID Principles Implementation

### Single Responsibility Principle (SRP)
- **RoomService**: Handles only room management operations
- **StreamingService**: Manages only streaming operations
- **LiveIndicator Component**: Displays only stream status
- **StreamControls Component**: Handles only stream control UI

### Open/Closed Principle (OCP)
- **Participant Model**: Extensible for new roles without modification
- **Stream Platform Enum**: Easy to add new platforms
- **Component Architecture**: New features can be added without changing existing code

### Liskov Substitution Principle (LSP)
- **Service Interfaces**: All services implement their interfaces correctly
- **Component Props**: Components accept interface types, not concrete implementations

### Interface Segregation Principle (ISP)
- **Participant Permissions**: Separate interfaces for different permission sets
- **Stream Metadata**: Specific interfaces for different stream types
- **API Responses**: Focused interfaces for specific operations

### Dependency Inversion Principle (DIP)
- **Service Injection**: Controllers depend on service interfaces, not implementations
- **Context Pattern**: Components depend on context interfaces
- **LiveKit Integration**: Services depend on abstractions, not concrete LiveKit classes

## 📋 Prerequisites

- **Node.js** 18+
- **LiveKit Server** (local or hosted)
- **LiveKit CLI** installed and configured

## 🚀 Quick Start

### 1. Clone and Setup
```bash
git clone <repository-url>
cd livekit-test
```

### 2. Backend Setup
```bash
cd backend
npm install

# The .env file is already configured with development values
# For full LiveKit functionality, update these credentials:
# LIVEKIT_API_KEY=your_actual_api_key
# LIVEKIT_API_SECRET=your_actual_secret
# LIVEKIT_WS_URL=ws://localhost:7880

npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

### 5. LiveKit Server (Optional for full functionality)
```bash
# Install LiveKit CLI if not already installed
# curl -sSf https://get.livekit.io | bash

# Start local LiveKit server
livekit-server --dev
```

## 🎮 How to Use

### Development Mode
The application runs in development mode without requiring a LiveKit server:
- ✅ Room creation and management works
- ✅ UI and live stream indicator display correctly  
- ✅ All frontend functionality is testable
- ⚠️ Actual video/audio requires LiveKit server

### Production Mode
For full video conferencing functionality:
1. Set up LiveKit server (local or cloud)
2. Update `.env` with real credentials
3. Restart the backend server

## 🎯 Live Stream Indicator Acceptance Criteria

### ✅ Live Stream Indicator
- [x] Red "Live" badge displayed at top of meeting window when streaming
- [x] Timer showing duration of live stream (MM:SS format, HH:MM:SS for longer streams)
- [x] Badge includes pulsing dot animation

### ✅ Platform Label
- [x] Platform name appears next to "Live" badge
- [x] Shows on hover with tooltip
- [x] Supports YouTube, Facebook, and custom RTMP names

### ✅ Visibility to Users
- [x] Host can see live stream status at all times
- [x] Moderator can see live stream status at all times  
- [x] Presenter can see live stream status at all times
- [x] All attendees can see "Live" indicator (aware session is being streamed)

### ✅ Consistency Across Roles
- [x] Host always has control over stopping live stream
- [x] Moderators can stop live stream
- [x] Presenters cannot stop live stream (based on Host configuration)

### ✅ Accuracy of Status
- [x] Indicator switches to "Live" immediately when streaming begins
- [x] Timer starts counting from stream start time
- [x] Badge and timer disappear instantly when stream stops
- [x] Real-time updates via WebSocket for all participants

## 🔧 Configuration

### Backend Environment (.env)
```env
NODE_ENV=development
PORT=3001
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_WS_URL=ws://localhost:7880
CORS_ORIGIN=http://localhost:3000
```

### Frontend Environment (.env)
```env
REACT_APP_BACKEND_URL=http://localhost:3001
REACT_APP_LIVEKIT_WS_URL=ws://localhost:7880
```

## 📡 API Endpoints

### Rooms
- `POST /api/rooms` - Create room
- `GET /api/rooms/:roomId` - Get room details
- `POST /api/rooms/:roomId/join` - Join room
- `DELETE /api/rooms/:roomId/participants/:participantId` - Leave room

### Streaming
- `POST /api/streams/start` - Start live stream
- `POST /api/streams/stop` - Stop live stream
- `GET /api/streams/:roomId/status` - Get stream status
- `GET /api/streams/:roomId/active` - Check if stream active

## 🎮 Usage

### Creating a Room
1. Open frontend application
2. Enter room name and your name
3. Click "Create & Join Room"
4. You'll be assigned as Host with streaming permissions

### Starting a Live Stream
1. In the meeting room, use Stream Controls
2. Select platform (YouTube, Facebook, or Custom RTMP)
3. For RTMP: Enter RTMP URL and Stream Key
4. Click "Start Live Stream"
5. Live indicator appears immediately for all participants

### Live Stream Experience
- **Host/Moderator**: See live indicator with stop button
- **Presenter**: See live indicator (cannot stop)
- **Attendee**: See live indicator (aware of streaming)
- **Timer**: Updates every second for all participants
- **Platform**: Hover over platform label for details

## 🧪 Testing

### Backend
```bash
cd backend
npm test
```

### Frontend  
```bash
cd frontend
npm test
```

## 📦 Deployment

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve build folder with your preferred static server
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Troubleshooting

**Backend fails to start:**
- ✅ Ensure Node.js 18+ is installed
- ✅ Run `npm install` in the backend directory  
- ✅ Check that port 3001 is available

**Frontend fails to start:**
- ✅ Ensure Node.js 18+ is installed
- ✅ Run `npm install` in the frontend directory
- ✅ Check that port 3000 is available

**LiveKit integration issues:**
- ✅ Verify LiveKit server is running on ws://localhost:7880
- ✅ Check LIVEKIT_API_KEY and LIVEKIT_API_SECRET in .env
- ✅ The app works in development mode without LiveKit for UI testing

**Live stream indicator not working:**
- ✅ Check WebSocket connection to backend
- ✅ Verify participant has streaming permissions
- ✅ Test with development backend (mock streaming)

For support and questions:
- Check the individual README files in `/backend` and `/frontend`
- Review LiveKit documentation: https://docs.livekit.io/
- Open an issue for bugs or feature requests
