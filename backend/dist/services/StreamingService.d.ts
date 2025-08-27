import { IStreamMetadata, IStreamStartRequest, IStreamStopRequest, IStreamStatusResponse } from '@interfaces/index';
import { IRoomService } from './RoomService';
export interface IStreamingService {
    startStream(request: IStreamStartRequest): Promise<IStreamMetadata>;
    stopStream(request: IStreamStopRequest): Promise<void>;
    getStreamStatus(roomId: string): Promise<IStreamStatusResponse>;
    isStreamActive(roomId: string): Promise<boolean>;
}
export declare class StreamingService implements IStreamingService {
    private roomService;
    private activeStreams;
    constructor(roomService: IRoomService);
    startStream(request: IStreamStartRequest): Promise<IStreamMetadata>;
    stopStream(request: IStreamStopRequest): Promise<void>;
    getStreamStatus(roomId: string): Promise<IStreamStatusResponse>;
    isStreamActive(roomId: string): Promise<boolean>;
    private startLiveKitEgress;
    private stopLiveKitEgress;
}
//# sourceMappingURL=StreamingService.d.ts.map