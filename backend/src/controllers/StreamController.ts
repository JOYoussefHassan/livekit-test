import { Request, Response } from 'express';
import { IStreamingService } from '@services/StreamingService';

export class StreamController {
  constructor(private streamingService: IStreamingService) {}

  startStream = async (req: Request, res: Response): Promise<void> => {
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
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  stopStream = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId, participantId } = req.body;

      if (!roomId || !participantId) {
        res.status(400).json({ error: 'Room ID and participant ID are required' });
        return;
      }

      await this.streamingService.stopStream({ roomId, participantId });

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  getStreamStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId } = req.params;

      if (!roomId) {
        res.status(400).json({ error: 'Room ID is required' });
        return;
      }

      const status = await this.streamingService.getStreamStatus(roomId);

      res.json({ status });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  isStreamActive = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId } = req.params;

      if (!roomId) {
        res.status(400).json({ error: 'Room ID is required' });
        return;
      }

      const isActive = await this.streamingService.isStreamActive(roomId);

      res.json({ isActive });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  getDetailedStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId } = req.params;

      if (!roomId) {
        res.status(400).json({ error: 'Room ID is required' });
        return;
      }

      const detailedStatus = await this.streamingService.getDetailedStreamStatus(roomId);

      res.json({ detailedStatus });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  checkStreamHealth = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId } = req.params;

      if (!roomId) {
        res.status(400).json({ error: 'Room ID is required' });
        return;
      }

      const healthCheck = await this.streamingService.verifyStreamHealth(roomId);

      res.json({ healthCheck });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };
}
