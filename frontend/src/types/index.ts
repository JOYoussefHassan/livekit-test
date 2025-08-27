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

export enum ParticipantRole {
  HOST = 'host',
  MODERATOR = 'moderator',
  PRESENTER = 'presenter',
  ATTENDEE = 'attendee'
}

export interface ParticipantPermissions {
  canStream: boolean;
  canStopStream: boolean;
  canManageParticipants: boolean;
  canShareScreen: boolean;
  canMuteOthers: boolean;
}

export enum StreamPlatform {
  YOUTUBE = 'youtube',
  FACEBOOK = 'facebook',
  RTMP = 'rtmp'
}

export interface IStreamStatus {
  isLive: boolean;
  startTime?: Date;
  duration?: number;
  platform?: StreamPlatform;
  platformName?: string;
}

export interface LiveIndicatorProps {
  isLive: boolean;
  duration?: number;
  platform?: StreamPlatform;
  platformName?: string;
  onStopStream?: () => void;
  canStopStream?: boolean;
}

export interface MeetingRoomProps {
  room: IRoom;
  currentParticipant: IParticipant;
  onLeaveRoom: () => void;
}

export interface StreamControlsProps {
  canStream: boolean;
  canStopStream: boolean;
  isStreaming: boolean;
  onStartStream: (platform?: StreamPlatform, platformName?: string, rtmpUrl?: string, streamKey?: string) => void;
  onStopStream: () => void;
}
