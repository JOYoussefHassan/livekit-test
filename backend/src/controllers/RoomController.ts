import { Request, Response } from 'express';
import { Server } from 'socket.io';
import { IRoomService } from '@services/RoomService';
import { ParticipantRole } from '@interfaces/index';

export class RoomController {
  constructor(
    private roomService: IRoomService,
    private io?: Server
  ) {}

  createRoom = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, hostId, hostName } = req.body;

      if (!name || !hostId || !hostName) {
        res.status(400).json({ error: 'Name, hostId, and hostName are required' });
        return;
      }

      const room = await this.roomService.createRoom(name, hostId, hostName);
      const token = await this.roomService.generateAccessToken(room.id, hostId, hostName);

      // Emit room created event and initial participant list via Socket.IO
      if (this.io) {
        // Emit to all clients that a room was created
        this.io.emit('room-created', { roomId: room.id, room });
        
        // Find the host participant
        const hostParticipant = room.participants.find(p => p.id === hostId);
        if (hostParticipant) {
          this.io.to(room.id).emit('participant-joined', hostParticipant);
          this.io.to(room.id).emit('participants-updated', room.participants);
        }
      }

      res.status(201).json({
        room,
        token
      });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  getRoom = async (req: Request, res: Response): Promise<void> => {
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
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  joinRoom = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { participantId, participantName, role = ParticipantRole.ATTENDEE } = req.body;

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

      // Emit participant joined event via Socket.IO
      if (this.io) {
        const room = await this.roomService.getRoom(roomId);
        if (room) {
          this.io.to(roomId).emit('participant-joined', participant);
          this.io.to(roomId).emit('participants-updated', room.participants);
        }
      }

      res.json({
        participant,
        token
      });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  leaveRoom = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId, participantId } = req.params;

      if (!roomId || !participantId) {
        res.status(400).json({ error: 'Room ID and participant ID are required' });
        return;
      }

      await this.roomService.removeParticipant(roomId, participantId);

      // Emit participant left event via Socket.IO
      if (this.io) {
        const room = await this.roomService.getRoom(roomId);
        this.io.to(roomId).emit('participant-left', participantId);
        if (room) {
          this.io.to(roomId).emit('participants-updated', room.participants);
        }
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };

  deleteRoom = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomId } = req.params;

      if (!roomId) {
        res.status(400).json({ error: 'Room ID is required' });
        return;
      }

      await this.roomService.deleteRoom(roomId);

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };
}
