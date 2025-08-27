"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomService = void 0;
const livekit_server_sdk_1 = require("livekit-server-sdk");
const index_1 = require("@interfaces/index");
const index_2 = require("@models/index");
class RoomService {
    constructor() {
        this.rooms = new Map();
        const apiKey = process.env.LIVEKIT_API_KEY;
        const apiSecret = process.env.LIVEKIT_API_SECRET;
        const wsUrl = process.env.LIVEKIT_WS_URL;
        if (!apiKey || !apiSecret || !wsUrl) {
            throw new Error('LiveKit credentials are not configured');
        }
        this.livekitClient = new livekit_server_sdk_1.RoomServiceClient(wsUrl, apiKey, apiSecret);
    }
    async createRoom(name, hostId, hostName) {
        try {
            await this.livekitClient.createRoom({
                name: hostId,
                maxParticipants: 50
            });
            const host = index_2.Participant.createHost(hostId, hostId, hostName);
            const room = new index_2.Room(hostId, name, new Date(), [host], hostId);
            this.rooms.set(hostId, room);
            return room;
        }
        catch (error) {
            throw new Error(`Failed to create room: ${error}`);
        }
    }
    async getRoom(roomId) {
        return this.rooms.get(roomId) || null;
    }
    async deleteRoom(roomId) {
        try {
            await this.livekitClient.deleteRoom(roomId);
            this.rooms.delete(roomId);
        }
        catch (error) {
            throw new Error(`Failed to delete room: ${error}`);
        }
    }
    async addParticipant(roomId, participantData) {
        const room = await this.getRoom(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        let participant;
        switch (participantData.role) {
            case index_1.ParticipantRole.HOST:
                participant = index_2.Participant.createHost(participantData.id, participantData.id, participantData.name);
                break;
            case index_1.ParticipantRole.MODERATOR:
                participant = index_2.Participant.createModerator(participantData.id, participantData.id, participantData.name);
                break;
            case index_1.ParticipantRole.PRESENTER:
                participant = index_2.Participant.createPresenter(participantData.id, participantData.id, participantData.name);
                break;
            default:
                participant = index_2.Participant.createAttendee(participantData.id, participantData.id, participantData.name);
        }
        room.addParticipant(participant);
        return participant;
    }
    async removeParticipant(roomId, participantId) {
        const room = await this.getRoom(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        room.removeParticipant(participantId);
    }
    async generateAccessToken(roomId, participantId, participantName) {
        const apiKey = process.env.LIVEKIT_API_KEY;
        const apiSecret = process.env.LIVEKIT_API_SECRET;
        const token = new livekit_server_sdk_1.AccessToken(apiKey, apiSecret, {
            identity: participantId,
            name: participantName
        });
        token.addGrant({
            room: roomId,
            roomJoin: true,
            canPublish: true,
            canSubscribe: true
        });
        return await token.toJwt();
    }
}
exports.RoomService = RoomService;
//# sourceMappingURL=RoomService.js.map