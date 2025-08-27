import { Request, Response } from 'express';
import { IStreamingService } from '@services/StreamingService';
export declare class StreamController {
    private streamingService;
    constructor(streamingService: IStreamingService);
    startStream: (req: Request, res: Response) => Promise<void>;
    stopStream: (req: Request, res: Response) => Promise<void>;
    getStreamStatus: (req: Request, res: Response) => Promise<void>;
    isStreamActive: (req: Request, res: Response) => Promise<void>;
}
//# sourceMappingURL=StreamController.d.ts.map