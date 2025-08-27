import { IRoom, IParticipant, ParticipantRole } from '@interfaces/index';
export interface IRoomService {
    createRoom(name: string, hostId: string, hostName: string): Promise<IRoom>;
    getRoom(roomId: string): Promise<IRoom | null>;
    deleteRoom(roomId: string): Promise<void>;
    addParticipant(roomId: string, participantData: {
        id: string;
        name: string;
        role: ParticipantRole;
    }): Promise<IParticipant>;
    removeParticipant(roomId: string, participantId: string): Promise<void>;
    generateAccessToken(roomId: string, participantId: string, participantName: string): Promise<string>;
}
export declare class RoomService implements IRoomService {
    private rooms;
    private livekitClient;
    constructor();
    createRoom(name: string, hostId: string, hostName: string): Promise<IRoom>;
    getRoom(roomId: string): Promise<IRoom | null>;
    deleteRoom(roomId: string): Promise<void>;
    addParticipant(roomId: string, participantData: {
        id: string;
        name: string;
        role: ParticipantRole;
    }): Promise<IParticipant>;
    removeParticipant(roomId: string, participantId: string): Promise<void>;
    generateAccessToken(roomId: string, participantId: string, participantName: string): Promise<string>;
}
//# sourceMappingURL=RoomService.d.ts.map