import { Router } from 'express';
import { StreamController } from '@controllers/StreamController';

export function createStreamRoutes(streamController: StreamController): Router {
  const router = Router();

  // POST /streams/start - Start live streaming
  router.post('/start', streamController.startStream);

  // POST /streams/stop - Stop live streaming
  router.post('/stop', streamController.stopStream);

  // GET /streams/:roomId/status - Get stream status
  router.get('/:roomId/status', streamController.getStreamStatus);

  // GET /streams/:roomId/active - Check if stream is active
  router.get('/:roomId/active', streamController.isStreamActive);

  // GET /streams/:roomId/detailed - Get detailed stream status
  router.get('/:roomId/detailed', streamController.getDetailedStatus);

  // GET /streams/:roomId/health - Check stream health
  router.get('/:roomId/health', streamController.checkStreamHealth);

  return router;
}
