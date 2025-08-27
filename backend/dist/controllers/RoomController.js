"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomController = void 0;
const index_1 = require("@interfaces/index");
class RoomController {
    constructor(roomService) {
        this.roomService = roomService;
        this.createRoom = async (req, res) => {
            try {
                const { name, hostId, hostName } = req.body;
                if (!name || !hostId || !hostName) {
                    res.status(400).json({ error: 'Name, hostId, and hostName are required' });
                    return;
                }
                const room = await this.roomService.createRoom(name, hostId, hostName);
                const token = await this.roomService.generateAccessToken(room.id, hostId, hostName);
                res.status(201).json({
                    room,
                    token
                });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.getRoom = async (req, res) => {
            try {
                const { roomId } = req.params;
                if (!roomId) {
                    res.status(400).json({ error: 'Room ID is required' });
                    return;
                }
                const room = await this.roomService.getRoom(roomId);
                if (!room) {
                    res.status(404).json({ error: 'Room not found' });
                    return;
                }
                res.json({ room });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.joinRoom = async (req, res) => {
            try {
                const { roomId } = req.params;
                const { participantId, participantName, role = index_1.ParticipantRole.ATTENDEE } = req.body;
                if (!roomId) {
                    res.status(400).json({ error: 'Room ID is required' });
                    return;
                }
                if (!participantId || !participantName) {
                    res.status(400).json({ error: 'Participant ID and name are required' });
                    return;
                }
                const participant = await this.roomService.addParticipant(roomId, {
                    id: participantId,
                    name: participantName,
                    role
                });
                const token = await this.roomService.generateAccessToken(roomId, participantId, participantName);
                res.json({
                    participant,
                    token
                });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.leaveRoom = async (req, res) => {
            try {
                const { roomId, participantId } = req.params;
                if (!roomId || !participantId) {
                    res.status(400).json({ error: 'Room ID and participant ID are required' });
                    return;
                }
                await this.roomService.removeParticipant(roomId, participantId);
                res.status(204).send();
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.deleteRoom = async (req, res) => {
            try {
                const { roomId } = req.params;
                if (!roomId) {
                    res.status(400).json({ error: 'Room ID is required' });
                    return;
                }
                await this.roomService.deleteRoom(roomId);
                res.status(204).send();
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
    }
}
exports.RoomController = RoomController;
//# sourceMappingURL=RoomController.js.map