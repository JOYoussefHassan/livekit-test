"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamController = void 0;
class StreamController {
    constructor(streamingService) {
        this.streamingService = streamingService;
        this.startStream = async (req, res) => {
            try {
                const { roomId, participantId, platform, platformName, rtmpUrl, streamKey } = req.body;
                if (!roomId || !participantId) {
                    res.status(400).json({ error: 'Room ID and participant ID are required' });
                    return;
                }
                const streamMetadata = await this.streamingService.startStream({
                    roomId,
                    participantId,
                    platform,
                    platformName,
                    rtmpUrl,
                    streamKey
                });
                res.json({ streamMetadata });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.stopStream = async (req, res) => {
            try {
                const { roomId, participantId } = req.body;
                if (!roomId || !participantId) {
                    res.status(400).json({ error: 'Room ID and participant ID are required' });
                    return;
                }
                await this.streamingService.stopStream({ roomId, participantId });
                res.status(204).send();
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.getStreamStatus = async (req, res) => {
            try {
                const { roomId } = req.params;
                if (!roomId) {
                    res.status(400).json({ error: 'Room ID is required' });
                    return;
                }
                const status = await this.streamingService.getStreamStatus(roomId);
                res.json({ status });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
        this.isStreamActive = async (req, res) => {
            try {
                const { roomId } = req.params;
                if (!roomId) {
                    res.status(400).json({ error: 'Room ID is required' });
                    return;
                }
                const isActive = await this.streamingService.isStreamActive(roomId);
                res.json({ isActive });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        };
    }
}
exports.StreamController = StreamController;
//# sourceMappingURL=StreamController.js.map