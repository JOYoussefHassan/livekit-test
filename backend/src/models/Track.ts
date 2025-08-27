import { ITrack, TrackKind, TrackSource } from '@interfaces/index';

export class Track implements ITrack {
  constructor(
    public id: string,
    public participantId: string,
    public kind: TrackKind,
    public source: TrackSource,
    public isEnabled: boolean = true,
    public isMuted: boolean = false
  ) {}

  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
  }

  mute(): void {
    this.isMuted = true;
  }

  unmute(): void {
    this.isMuted = false;
  }

  toggle(): void {
    this.isEnabled = !this.isEnabled;
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
  }
}
