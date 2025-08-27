"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const socket_io_1 = require("socket.io");
const http_1 = require("http");
const index_1 = require("@services/index");
const index_2 = require("@controllers/index");
const index_3 = require("@routes/index");
dotenv_1.default.config();
class Application {
    constructor() {
        this.app = (0, express_1.default)();
        this.server = (0, http_1.createServer)(this.app);
        this.io = new socket_io_1.Server(this.server, {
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
    initializeServices() {
        this.roomService = new index_1.RoomService();
        this.streamingService = new index_1.StreamingService(this.roomService);
        this.roomController = new index_2.RoomController(this.roomService);
        this.streamController = new index_2.StreamController(this.streamingService);
    }
    initializeMiddlewares() {
        this.app.use((0, helmet_1.default)());
        this.app.use((0, cors_1.default)({
            origin: process.env.CORS_ORIGIN || "http://localhost:3000",
            credentials: true
        }));
        this.app.use(express_1.default.json());
        this.app.use(express_1.default.urlencoded({ extended: true }));
    }
    initializeRoutes() {
        this.app.get('/health', (req, res) => {
            res.json({ status: 'OK', timestamp: new Date().toISOString() });
        });
        this.app.use('/api/rooms', (0, index_3.createRoomRoutes)(this.roomController));
        this.app.use('/api/streams', (0, index_3.createStreamRoutes)(this.streamController));
        this.app.use('*', (req, res) => {
            res.status(404).json({ error: 'Route not found' });
        });
    }
    initializeSocketIO() {
        this.io.on('connection', (socket) => {
            console.log('Client connected:', socket.id);
            socket.on('join-room', (roomId) => {
                socket.join(roomId);
                console.log(`Socket ${socket.id} joined room ${roomId}`);
            });
            socket.on('leave-room', (roomId) => {
                socket.leave(roomId);
                console.log(`Socket ${socket.id} left room ${roomId}`);
            });
            socket.on('stream-started', (data) => {
                socket.to(data.roomId).emit('stream-status-changed', {
                    isLive: true,
                    streamData: data.streamData
                });
            });
            socket.on('stream-stopped', (data) => {
                socket.to(data.roomId).emit('stream-status-changed', {
                    isLive: false
                });
            });
            socket.on('disconnect', () => {
                console.log('Client disconnected:', socket.id);
            });
        });
    }
    start() {
        const port = process.env.PORT || 3001;
        this.server.listen(port, () => {
            console.log(`LiveKit Backend Server running on port ${port}`);
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    }
    getApp() {
        return this.app;
    }
    getIO() {
        return this.io;
    }
}
exports.default = Application;
//# sourceMappingURL=app.js.map