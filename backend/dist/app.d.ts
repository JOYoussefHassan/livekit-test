import express from 'express';
import { Server } from 'socket.io';
declare class Application {
    private app;
    private server;
    private io;
    private roomService;
    private streamingService;
    private roomController;
    private streamController;
    constructor();
    private initializeServices;
    private initializeMiddlewares;
    private initializeRoutes;
    private initializeSocketIO;
    start(): void;
    getApp(): express.Application;
    getIO(): Server;
}
export default Application;
//# sourceMappingURL=app.d.ts.map