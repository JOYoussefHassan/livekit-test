import { IRoom, IParticipant, IStreamMetadata } from '@interfaces/index';
export declare class Room implements IRoom {
    id: string;
    name: string;
    createdAt: Date;
    participants: IParticipant[];
    hostId: string;
    maxParticipants: number;
    isStreamingLive: boolean;
    streamMetadata?: IStreamMetadata | undefined;
    constructor(id: string, name: string, createdAt: Date | undefined, participants: IParticipant[] | undefined, hostId: string, maxParticipants?: number, isStreamingLive?: boolean, streamMetadata?: IStreamMetadata | undefined);
    addParticipant(participant: IParticipant): void;
    removeParticipant(participantId: string): void;
    getParticipant(participantId: string): IParticipant | undefined;
    getHost(): IParticipant | undefined;
    canParticipantStream(participantId: string): boolean;
    canParticipantStopStream(participantId: string): boolean;
    startStreaming(streamMetadata: IStreamMetadata): void;
    stopStreaming(): void;
    getStreamDuration(): number;
}
//# sourceMappingURL=Room.d.ts.map