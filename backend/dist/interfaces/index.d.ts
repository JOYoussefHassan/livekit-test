export interface IParticipant {
    id: string;
    identity: string;
    name: string;
    role: ParticipantRole;
    permissions: ParticipantPermissions;
    joinedAt: Date;
    isConnected: boolean;
}
export interface IRoom {
    id: string;
    name: string;
    createdAt: Date;
    participants: IParticipant[];
    hostId: string;
    maxParticipants: number;
    isStreamingLive: boolean;
    streamMetadata?: IStreamMetadata;
    addParticipant(participant: IParticipant): void;
    removeParticipant(participantId: string): void;
    getParticipant(participantId: string): IParticipant | undefined;
    getHost(): IParticipant | undefined;
    canParticipantStream(participantId: string): boolean;
    canParticipantStopStream(participantId: string): boolean;
    startStreaming(streamMetadata: IStreamMetadata): void;
    stopStreaming(): void;
    getStreamDuration(): number;
}
export interface ITrack {
    id: string;
    participantId: string;
    kind: TrackKind;
    source: TrackSource;
    isEnabled: boolean;
    isMuted: boolean;
}
export interface IStreamMetadata {
    isLive: boolean;
    startTime: Date;
    duration: number;
    platform?: StreamPlatform;
    platformName?: string;
    streamKey?: string;
    rtmpUrl?: string;
}
export declare enum ParticipantRole {
    HOST = "host",
    MODERATOR = "moderator",
    PRESENTER = "presenter",
    ATTENDEE = "attendee"
}
export interface ParticipantPermissions {
    canStream: boolean;
    canStopStream: boolean;
    canManageParticipants: boolean;
    canShareScreen: boolean;
    canMuteOthers: boolean;
}
export declare enum TrackKind {
    AUDIO = "audio",
    VIDEO = "video"
}
export declare enum TrackSource {
    CAMERA = "camera",
    MICROPHONE = "microphone",
    SCREEN_SHARE = "screen_share"
}
export declare enum StreamPlatform {
    YOUTUBE = "youtube",
    FACEBOOK = "facebook",
    RTMP = "rtmp"
}
export interface IStreamStartRequest {
    roomId: string;
    participantId: string;
    platform?: StreamPlatform;
    platformName?: string;
    rtmpUrl?: string;
    streamKey?: string;
}
export interface IStreamStopRequest {
    roomId: string;
    participantId: string;
}
export interface IStreamStatusResponse {
    isLive: boolean;
    startTime?: Date;
    duration?: number;
    platform?: StreamPlatform;
    platformName?: string;
}
//# sourceMappingURL=index.d.ts.map