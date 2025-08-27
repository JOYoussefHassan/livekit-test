"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamingService = void 0;
const index_1 = require("@interfaces/index");
class StreamingService {
    constructor(roomService) {
        this.roomService = roomService;
        this.activeStreams = new Map();
    }
    async startStream(request) {
        const { roomId, participantId, platform, platformName, rtmpUrl, streamKey } = request;
        const room = await this.roomService.getRoom(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        if (!room.canParticipantStream(participantId)) {
            throw new Error('Participant does not have permission to stream');
        }
        if (room.isStreamingLive) {
            throw new Error('Room is already streaming live');
        }
        if (platform === index_1.StreamPlatform.RTMP && (!rtmpUrl || !streamKey)) {
            throw new Error('RTMP URL and stream key are required for RTMP streaming');
        }
        const streamMetadata = {
            isLive: true,
            startTime: new Date(),
            duration: 0,
            ...(platform && { platform }),
            ...(platformName && { platformName }),
            ...(rtmpUrl && { rtmpUrl }),
            ...(streamKey && { streamKey })
        };
        try {
            await this.startLiveKitEgress(roomId, streamMetadata);
            room.startStreaming(streamMetadata);
            this.activeStreams.set(roomId, streamMetadata);
            return streamMetadata;
        }
        catch (error) {
            throw new Error(`Failed to start stream: ${error}`);
        }
    }
    async stopStream(request) {
        const { roomId, participantId } = request;
        const room = await this.roomService.getRoom(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        if (!room.canParticipantStopStream(participantId)) {
            throw new Error('Participant does not have permission to stop stream');
        }
        if (!room.isStreamingLive) {
            throw new Error('Room is not currently streaming');
        }
        try {
            await this.stopLiveKitEgress(roomId);
            room.stopStreaming();
            this.activeStreams.delete(roomId);
        }
        catch (error) {
            throw new Error(`Failed to stop stream: ${error}`);
        }
    }
    async getStreamStatus(roomId) {
        const room = await this.roomService.getRoom(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        if (!room.isStreamingLive || !room.streamMetadata) {
            return { isLive: false };
        }
        const duration = room.getStreamDuration();
        return {
            isLive: true,
            startTime: room.streamMetadata.startTime,
            duration,
            ...(room.streamMetadata.platform && { platform: room.streamMetadata.platform }),
            ...(room.streamMetadata.platformName && { platformName: room.streamMetadata.platformName })
        };
    }
    async isStreamActive(roomId) {
        const room = await this.roomService.getRoom(roomId);
        return room?.isStreamingLive || false;
    }
    async startLiveKitEgress(roomId, streamMetadata) {
        console.log(`Starting LiveKit egress for room ${roomId}`, streamMetadata);
        return new Promise((resolve) => {
            setTimeout(resolve, 1000);
        });
    }
    async stopLiveKitEgress(roomId) {
        console.log(`Stopping LiveKit egress for room ${roomId}`);
        return new Promise((resolve) => {
            setTimeout(resolve, 500);
        });
    }
}
exports.StreamingService = StreamingService;
//# sourceMappingURL=StreamingService.js.map