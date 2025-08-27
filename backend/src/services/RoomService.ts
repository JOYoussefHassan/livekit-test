import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import { IRoom, IParticipant, ParticipantRole } from '@interfaces/index';
import { Room, Participant } from '@models/index';

export interface IRoomService {
  createRoom(name: string, hostId: string, hostName: string): Promise<IRoom>;
  getRoom(roomId: string): Promise<IRoom | null>;
  deleteRoom(roomId: string): Promise<void>;
  addParticipant(roomId: string, participantData: { id: string; name: string; role: ParticipantRole }): Promise<IParticipant>;
  removeParticipant(roomId: string, participantId: string): Promise<void>;
  generateAccessToken(roomId: string, participantId: string, participantName: string): Promise<string>;
}

export class RoomService implements IRoomService {
  private rooms: Map<string, IRoom> = new Map();
  private livekitClient?: RoomServiceClient;

  constructor() {
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const wsUrl = process.env.LIVEKIT_WS_URL;

    if (!apiKey || !apiSecret || !wsUrl) {
      console.warn('⚠️  LiveKit credentials not configured. Running in development mode.');
      console.warn('   To enable full LiveKit functionality, configure LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and LIVEKIT_WS_URL in .env');
      // Don't throw error in development, just log warning
      return;
    }

    try {
      this.livekitClient = new RoomServiceClient(wsUrl, apiKey, apiSecret);
      console.log('✅ LiveKit client initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize LiveKit client:', error);
      console.warn('   Running without LiveKit integration');
    }
  }

  async createRoom(name: string, hostId: string, hostName: string): Promise<IRoom> {
    try {
      // Create room in LiveKit if client is available
      if (this.livekitClient) {
        await this.livekitClient.createRoom({
          name: hostId, // Use hostId as room name for uniqueness
          maxParticipants: 50
        });
      } else {
        console.log('🔧 Development mode: Creating room without LiveKit integration');
      }

      // Create host participant
      const host = Participant.createHost(hostId, hostId, hostName);

      // Create room model
      const room = new Room(hostId, name, new Date(), [host], hostId);
      
      this.rooms.set(hostId, room);
      return room;
    } catch (error) {
      throw new Error(`Failed to create room: ${error}`);
    }
  }

  async getRoom(roomId: string): Promise<IRoom | null> {
    return this.rooms.get(roomId) || null;
  }

  async deleteRoom(roomId: string): Promise<void> {
    try {
      if (this.livekitClient) {
        await this.livekitClient.deleteRoom(roomId);
      } else {
        console.log('🔧 Development mode: Deleting room without LiveKit integration');
      }
      this.rooms.delete(roomId);
    } catch (error) {
      throw new Error(`Failed to delete room: ${error}`);
    }
  }

  async addParticipant(roomId: string, participantData: { id: string; name: string; role: ParticipantRole }): Promise<IParticipant> {
    const room = await this.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    let participant: Participant;
    switch (participantData.role) {
      case ParticipantRole.HOST:
        participant = Participant.createHost(participantData.id, participantData.id, participantData.name);
        break;
      case ParticipantRole.MODERATOR:
        participant = Participant.createModerator(participantData.id, participantData.id, participantData.name);
        break;
      case ParticipantRole.PRESENTER:
        participant = Participant.createPresenter(participantData.id, participantData.id, participantData.name);
        break;
      default:
        participant = Participant.createAttendee(participantData.id, participantData.id, participantData.name);
    }

    room.addParticipant(participant);
    return participant;
  }

  async removeParticipant(roomId: string, participantId: string): Promise<void> {
    const room = await this.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    room.removeParticipant(participantId);
  }

  async generateAccessToken(roomId: string, participantId: string, participantName: string): Promise<string> {
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      console.log('🔧 Development mode: Generating mock token');
      // Return a mock token for development
      return `dev-token-${participantId}-${Date.now()}`;
    }

    const token = new AccessToken(apiKey, apiSecret, {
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
