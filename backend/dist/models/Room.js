"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
class Room {
    constructor(id, name, createdAt = new Date(), participants = [], hostId, maxParticipants = 50, isStreamingLive = false, streamMetadata) {
        this.id = id;
        this.name = name;
        this.createdAt = createdAt;
        this.participants = participants;
        this.hostId = hostId;
        this.maxParticipants = maxParticipants;
        this.isStreamingLive = isStreamingLive;
        this.streamMetadata = streamMetadata;
    }
    addParticipant(participant) {
        if (this.participants.length >= this.maxParticipants) {
            throw new Error('Room is at maximum capacity');
        }
        const existingParticipant = this.participants.find(p => p.id === participant.id);
        if (existingParticipant) {
            throw new Error('Participant already exists in room');
        }
        this.participants.push(participant);
    }
    removeParticipant(participantId) {
        const index = this.participants.findIndex(p => p.id === participantId);
        if (index === -1) {
            throw new Error('Participant not found in room');
        }
        this.participants.splice(index, 1);
    }
    getParticipant(participantId) {
        return this.participants.find(p => p.id === participantId);
    }
    getHost() {
        return this.participants.find(p => p.id === this.hostId);
    }
    canParticipantStream(participantId) {
        const participant = this.getParticipant(participantId);
        return participant?.permissions.canStream ?? false;
    }
    canParticipantStopStream(participantId) {
        const participant = this.getParticipant(participantId);
        return participant?.permissions.canStopStream ?? false;
    }
    startStreaming(streamMetadata) {
        if (this.isStreamingLive) {
            throw new Error('Room is already streaming live');
        }
        this.isStreamingLive = true;
        this.streamMetadata = streamMetadata;
    }
    stopStreaming() {
        if (!this.isStreamingLive) {
            throw new Error('Room is not currently streaming');
        }
        this.isStreamingLive = false;
        this.streamMetadata = undefined;
    }
    getStreamDuration() {
        if (!this.isStreamingLive || !this.streamMetadata?.startTime) {
            return 0;
        }
        return Date.now() - this.streamMetadata.startTime.getTime();
    }
}
exports.Room = Room;
//# sourceMappingURL=Room.js.map