import { ITrack, TrackKind, TrackSource } from '@interfaces/index';
export declare class Track implements ITrack {
    id: string;
    participantId: string;
    kind: TrackKind;
    source: TrackSource;
    isEnabled: boolean;
    isMuted: boolean;
    constructor(id: string, participantId: string, kind: TrackKind, source: TrackSource, isEnabled?: boolean, isMuted?: boolean);
    enable(): void;
    disable(): void;
    mute(): void;
    unmute(): void;
    toggle(): void;
    toggleMute(): void;
}
//# sourceMappingURL=Track.d.ts.map