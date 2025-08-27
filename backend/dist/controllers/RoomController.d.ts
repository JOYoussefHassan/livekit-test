import { Request, Response } from 'express';
import { IRoomService } from '@services/RoomService';
export declare class RoomController {
    private roomService;
    constructor(roomService: IRoomService);
    createRoom: (req: Request, res: Response) => Promise<void>;
    getRoom: (req: Request, res: Response) => Promise<void>;
    joinRoom: (req: Request, res: Response) => Promise<void>;
    leaveRoom: (req: Request, res: Response) => Promise<void>;
    deleteRoom: (req: Request, res: Response) => Promise<void>;
}
//# sourceMappingURL=RoomController.d.ts.map