import { Router } from 'express';
import { RoomController } from '@controllers/RoomController';

export function createRoomRoutes(roomController: RoomController): Router {
  const router = Router();

  // POST /rooms - Create a new room
  router.post('/', roomController.createRoom);

  // GET /rooms/:roomId - Get room details
  router.get('/:roomId', roomController.getRoom);

  // POST /rooms/:roomId/join - Join a room
  router.post('/:roomId/join', roomController.joinRoom);

  // DELETE /rooms/:roomId/participants/:participantId - Leave a room
  router.delete('/:roomId/participants/:participantId', roomController.leaveRoom);

  // DELETE /rooms/:roomId - Delete a room
  router.delete('/:roomId', roomController.deleteRoom);

  return router;
}
