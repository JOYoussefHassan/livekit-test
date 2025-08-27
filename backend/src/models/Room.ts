import { IRoom, IParticipant, IStreamMetadata } from '@interfaces/index';
import { Participant } from './Participant';

export class Room implements IRoom {
  constructor(
    public id: string,
    public name: string,
    public createdAt: Date = new Date(),
    public participants: IParticipant[] = [],
    public hostId: string,
    public maxParticipants: number = 50,
    public isStreamingLive: boolean = false,
    public streamMetadata?: IStreamMetadata
  ) {}

  addParticipant(participant: IParticipant): void {
    if (this.participants.length >= this.maxParticipants) {
      throw new Error('Room is at maximum capacity');
    }

    const existingParticipant = this.participants.find(p => p.id === participant.id);
    if (existingParticipant) {
      throw new Error('Participant already exists in room');
    }

    this.participants.push(participant);
  }

  removeParticipant(participantId: string): void {
    const index = this.participants.findIndex(p => p.id === participantId);
    if (index === -1) {
      throw new Error('Participant not found in room');
    }

    this.participants.splice(index, 1);
  }

  getParticipant(participantId: string): IParticipant | undefined {
    return this.participants.find(p => p.id === participantId);
  }

  getHost(): IParticipant | undefined {
    return this.participants.find(p => p.id === this.hostId);
  }

  canParticipantStream(participantId: string): boolean {
    const participant = this.getParticipant(participantId);
    return participant?.permissions.canStream ?? false;
  }

  canParticipantStopStream(participantId: string): boolean {
    const participant = this.getParticipant(participantId);
    return participant?.permissions.canStopStream ?? false;
  }

  startStreaming(streamMetadata: IStreamMetadata): void {
    if (this.isStreamingLive) {
      throw new Error('Room is already streaming live');
    }

    this.isStreamingLive = true;
    this.streamMetadata = streamMetadata;
  }

  stopStreaming(): void {
    if (!this.isStreamingLive) {
      throw new Error('Room is not currently streaming');
    }

    this.isStreamingLive = false;
    this.streamMetadata = undefined;
  }

  getStreamDuration(): number {
    if (!this.isStreamingLive || !this.streamMetadata?.startTime) {
      return 0;
    }

    return Date.now() - this.streamMetadata.startTime.getTime();
  }
}
