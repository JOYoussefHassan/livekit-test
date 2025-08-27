import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { createServer } from 'http';

import { RoomService, StreamingService } from '@services/index';
import { RoomController, StreamController } from '@controllers/index';
import { createRoomRoutes, createStreamRoutes } from '@routes/index';

// Load environment variables
dotenv.config();

class Application {
  private app: express.Application;
  private server: any;
  private io: Server;
  private roomService!: RoomService;
  private streamingService!: StreamingService;
  private roomController!: RoomController;
  private streamController!: StreamController;

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new Server(this.server, {
      cors: {
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });

    this.initializeServices();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeSocketIO();
  }

  private initializeServices(): void {
    this.roomService = new RoomService();
    this.streamingService = new StreamingService(this.roomService);
    this.roomController = new RoomController(this.roomService, this.io);
    this.streamController = new StreamController(this.streamingService);
  }

  private initializeMiddlewares(): void {
    this.app.use(helmet());
    this.app.use(cors({
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
      credentials: true
    }));
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private initializeRoutes(): void {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'OK', timestamp: new Date().toISOString() });
    });

    // API routes
    this.app.use('/api/rooms', createRoomRoutes(this.roomController));
    this.app.use('/api/streams', createStreamRoutes(this.streamController));

    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({ error: 'Route not found' });
    });
  }

  private initializeSocketIO(): void {
    this.io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      socket.on('join-room', (roomId: string) => {
        socket.join(roomId);
        console.log(`Socket ${socket.id} joined room ${roomId}`);
        
        // Send current room state to the newly joined socket
        this.roomService.getRoom(roomId).then(room => {
          if (room) {
            socket.emit('participants-updated', room.participants);
            console.log(`Sent current participants to ${socket.id}:`, room.participants.length);
          }
        }).catch(err => {
          console.error('Error getting room for new socket:', err);
        });
      });

      socket.on('leave-room', (roomId: string) => {
        socket.leave(roomId);
        console.log(`Socket ${socket.id} left room ${roomId}`);
      });

      socket.on('stream-started', (data: { roomId: string; streamData: any }) => {
        socket.to(data.roomId).emit('stream-status-changed', {
          isLive: true,
          streamData: data.streamData
        });
      });

      socket.on('stream-stopped', (data: { roomId: string }) => {
        socket.to(data.roomId).emit('stream-status-changed', {
          isLive: false
        });
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  public start(): void {
    const port = process.env.PORT || 3001;
    
    this.server.listen(port, () => {
      console.log(`LiveKit Backend Server running on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  }

  public getApp(): express.Application {
    return this.app;
  }

  public getIO(): Server {
    return this.io;
  }
}

export default Application;
