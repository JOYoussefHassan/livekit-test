import { IParticipant, IRoom, ITrack, IStreamMetadata, ParticipantRole, ParticipantPermissions } from '@interfaces/index';

export class Participant implements IParticipant {
  constructor(
    public id: string,
    public identity: string,
    public name: string,
    public role: ParticipantRole,
    public permissions: ParticipantPermissions,
    public joinedAt: Date = new Date(),
    public isConnected: boolean = true
  ) {}

  static createHost(id: string, identity: string, name: string): Participant {
    return new Participant(
      id,
      identity,
      name,
      ParticipantRole.HOST,
      {
        canStream: true,
        canStopStream: true,
        canManageParticipants: true,
        canShareScreen: true,
        canMuteOthers: true
      }
    );
  }

  static createModerator(id: string, identity: string, name: string): Participant {
    return new Participant(
      id,
      identity,
      name,
      ParticipantRole.MODERATOR,
      {
        canStream: true,
        canStopStream: true,
        canManageParticipants: true,
        canShareScreen: true,
        canMuteOthers: true
      }
    );
  }

  static createPresenter(id: string, identity: string, name: string): Participant {
    return new Participant(
      id,
      identity,
      name,
      ParticipantRole.PRESENTER,
      {
        canStream: true,
        canStopStream: false,
        canManageParticipants: false,
        canShareScreen: true,
        canMuteOthers: false
      }
    );
  }

  static createAttendee(id: string, identity: string, name: string): Participant {
    return new Participant(
      id,
      identity,
      name,
      ParticipantRole.ATTENDEE,
      {
        canStream: false,
        canStopStream: false,
        canManageParticipants: false,
        canShareScreen: false,
        canMuteOthers: false
      }
    );
  }

  canPerformAction(action: keyof ParticipantPermissions): boolean {
    return this.permissions[action];
  }
}
