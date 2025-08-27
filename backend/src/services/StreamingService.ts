import { IStreamMetadata, IStreamStartRequest, IStreamStopRequest, IStreamStatusResponse, StreamPlatform } from '@interfaces/index';
import { IRoomService } from './RoomService';

export interface IStreamingService {
  startStream(request: IStreamStartRequest): Promise<IStreamMetadata>;
  stopStream(request: IStreamStopRequest): Promise<void>;
  getStreamStatus(roomId: string): Promise<IStreamStatusResponse>;
  isStreamActive(roomId: string): Promise<boolean>;
  getDetailedStreamStatus(roomId: string): Promise<IDetailedStreamStatus>;
  verifyStreamHealth(roomId: string): Promise<IStreamHealthCheck>;
}

interface IDetailedStreamStatus extends IStreamStatusResponse {
  streamId?: string;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'failed';
  lastHeartbeat?: Date;
  errorCount: number;
  totalUptime: number;
}

interface IStreamHealthCheck {
  isHealthy: boolean;
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    streamActive: boolean;
    connectionStable: boolean;
    recentErrors: boolean;
    uptimeGood: boolean;
  };
  lastChecked: Date;
  details?: string;
}

export class StreamingService implements IStreamingService {
  private activeStreams: Map<string, IStreamMetadata> = new Map();
  private streamHealth: Map<string, {
    connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'failed';
    lastHeartbeat: Date;
    errorCount: number;
    startTime: Date;
    streamId: string;
  }> = new Map();

  constructor(private roomService: IRoomService) {
    // Start health monitoring interval
    this.startHealthMonitoring();
  }

  async startStream(request: IStreamStartRequest): Promise<IStreamMetadata> {
    const { roomId, participantId, platform, platformName, rtmpUrl, streamKey } = request;

    // Validate room exists
    const room = await this.roomService.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check if participant has permission to stream
    if (!room.canParticipantStream(participantId)) {
      throw new Error('Participant does not have permission to stream');
    }

    // Check if room is already streaming
    if (room.isStreamingLive) {
      throw new Error('Room is already streaming live');
    }

    // Validate platform-specific requirements
    if (platform === StreamPlatform.RTMP && (!rtmpUrl || !streamKey)) {
      throw new Error('RTMP URL and stream key are required for RTMP streaming');
    }

    if (platform === StreamPlatform.FACEBOOK && (!rtmpUrl || !streamKey)) {
      throw new Error('Facebook server URL and stream key are required for Facebook streaming');
    }

    // Create stream metadata
    const streamId = `stream_${roomId}_${Date.now()}`;
    const streamMetadata: IStreamMetadata = {
      isLive: true,
      startTime: new Date(),
      duration: 0,
      ...(platform && { platform }),
      ...(platformName && { platformName }),
      ...(rtmpUrl && { rtmpUrl }),
      ...(streamKey && { streamKey })
    };

    // Start streaming (in a real implementation, this would integrate with LiveKit's egress)
    try {
      await this.startLiveKitEgress(roomId, streamMetadata);
      
      // Initialize stream health tracking
      this.streamHealth.set(roomId, {
        connectionStatus: 'connecting',
        lastHeartbeat: new Date(),
        errorCount: 0,
        startTime: new Date(),
        streamId
      });

      // Update room state
      room.startStreaming(streamMetadata);
      this.activeStreams.set(roomId, streamMetadata);

      // Simulate successful connection after a delay
      setTimeout(() => {
        const health = this.streamHealth.get(roomId);
        if (health) {
          health.connectionStatus = 'connected';
          health.lastHeartbeat = new Date();
          console.log(`✅ Stream ${streamId} successfully connected`);
        }
      }, 2000);

      console.log(`🎬 Stream initiated with ID: ${streamId}`);
      return streamMetadata;
    } catch (error) {
      throw new Error(`Failed to start stream: ${error}`);
    }
  }

  async stopStream(request: IStreamStopRequest): Promise<void> {
    const { roomId, participantId } = request;

    // Validate room exists
    const room = await this.roomService.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check if participant has permission to stop stream
    if (!room.canParticipantStopStream(participantId)) {
      throw new Error('Participant does not have permission to stop stream');
    }

    // Check if room is streaming
    if (!room.isStreamingLive) {
      throw new Error('Room is not currently streaming');
    }

    try {
      // Stop LiveKit egress
      await this.stopLiveKitEgress(roomId);
      
      // Update stream health
      const health = this.streamHealth.get(roomId);
      if (health) {
        health.connectionStatus = 'disconnected';
        console.log(`🛑 Stream ${health.streamId} stopped`);
      }
      
      // Update room state
      room.stopStreaming();
      this.activeStreams.delete(roomId);
      this.streamHealth.delete(roomId);
    } catch (error) {
      // Mark as failed if stop fails
      const health = this.streamHealth.get(roomId);
      if (health) {
        health.connectionStatus = 'failed';
        health.errorCount++;
      }
      throw new Error(`Failed to stop stream: ${error}`);
    }
  }

  async getStreamStatus(roomId: string): Promise<IStreamStatusResponse> {
    const room = await this.roomService.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    if (!room.isStreamingLive || !room.streamMetadata) {
      return { isLive: false };
    }

    const duration = room.getStreamDuration();

    return {
      isLive: true,
      startTime: room.streamMetadata.startTime,
      duration,
      ...(room.streamMetadata.platform && { platform: room.streamMetadata.platform }),
      ...(room.streamMetadata.platformName && { platformName: room.streamMetadata.platformName })
    };
  }

  async isStreamActive(roomId: string): Promise<boolean> {
    const room = await this.roomService.getRoom(roomId);
    return room?.isStreamingLive || false;
  }

  async getDetailedStreamStatus(roomId: string): Promise<IDetailedStreamStatus> {
    const room = await this.roomService.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    const health = this.streamHealth.get(roomId);
    const basicStatus = await this.getStreamStatus(roomId);

    if (!room.isStreamingLive || !room.streamMetadata || !health) {
      return {
        ...basicStatus,
        connectionStatus: 'disconnected',
        errorCount: 0,
        totalUptime: 0
      };
    }

    const totalUptime = Date.now() - health.startTime.getTime();

    return {
      ...basicStatus,
      streamId: health.streamId,
      connectionStatus: health.connectionStatus,
      lastHeartbeat: health.lastHeartbeat,
      errorCount: health.errorCount,
      totalUptime: Math.floor(totalUptime / 1000) // in seconds
    };
  }

  async verifyStreamHealth(roomId: string): Promise<IStreamHealthCheck> {
    const room = await this.roomService.getRoom(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    const health = this.streamHealth.get(roomId);
    const now = new Date();

    if (!room.isStreamingLive || !health) {
      return {
        isHealthy: false,
        status: 'unhealthy',
        checks: {
          streamActive: false,
          connectionStable: false,
          recentErrors: false,
          uptimeGood: false
        },
        lastChecked: now,
        details: 'Stream is not active'
      };
    }

    // Perform health checks
    const streamActive = room.isStreamingLive;
    const connectionStable = health.connectionStatus === 'connected';
    const timeSinceHeartbeat = now.getTime() - health.lastHeartbeat.getTime();
    const heartbeatHealthy = timeSinceHeartbeat < 30000; // Less than 30 seconds
    const recentErrors = health.errorCount === 0;
    const uptime = now.getTime() - health.startTime.getTime();
    const uptimeGood = uptime > 5000; // At least 5 seconds of uptime

    const healthyChecks = [streamActive, connectionStable, heartbeatHealthy, recentErrors, uptimeGood];
    const healthyCount = healthyChecks.filter(Boolean).length;

    let status: 'healthy' | 'degraded' | 'unhealthy';
    let isHealthy: boolean;

    if (healthyCount === 5) {
      status = 'healthy';
      isHealthy = true;
    } else if (healthyCount >= 3) {
      status = 'degraded';
      isHealthy = true;
    } else {
      status = 'unhealthy';
      isHealthy = false;
    }

    return {
      isHealthy,
      status,
      checks: {
        streamActive,
        connectionStable: connectionStable && heartbeatHealthy,
        recentErrors,
        uptimeGood
      },
      lastChecked: now,
      details: `${healthyCount}/5 health checks passed. Uptime: ${Math.floor(uptime/1000)}s`
    };
  }

  private startHealthMonitoring(): void {
    // Update heartbeats every 10 seconds for active streams
    setInterval(() => {
      for (const [roomId, health] of this.streamHealth.entries()) {
        if (health.connectionStatus === 'connected') {
          health.lastHeartbeat = new Date();
        }
      }
    }, 10000);

    console.log('🔍 Stream health monitoring started');
  }

  private async startLiveKitEgress(roomId: string, streamMetadata: IStreamMetadata): Promise<void> {
    // In a real implementation, this would use LiveKit's EgressServiceClient
    // to start streaming to the specified platform
    console.log(`🚀 Starting LiveKit egress for room ${roomId}`);
    
    if (streamMetadata.platform === StreamPlatform.FACEBOOK) {
      console.log(`📘 Facebook Live streaming:`, {
        platform: streamMetadata.platformName || 'Facebook Live',
        serverUrl: streamMetadata.rtmpUrl,
        streamKeyLength: streamMetadata.streamKey?.length || 0
      });
    } else if (streamMetadata.platform === StreamPlatform.RTMP) {
      console.log(`📡 Custom RTMP streaming:`, {
        platform: streamMetadata.platformName || 'Custom RTMP',
        rtmpUrl: streamMetadata.rtmpUrl,
        streamKeyLength: streamMetadata.streamKey?.length || 0
      });
    } else {
      console.log(`📺 Platform streaming:`, {
        platform: streamMetadata.platform || 'Unknown',
        platformName: streamMetadata.platformName
      });
    }
    
    // Simulate egress start
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`✅ Stream started successfully for room ${roomId}`);
        resolve();
      }, 1000);
    });
  }

  private async stopLiveKitEgress(roomId: string): Promise<void> {
    // In a real implementation, this would use LiveKit's EgressServiceClient
    // to stop the streaming
    console.log(`Stopping LiveKit egress for room ${roomId}`);
    
    // Simulate egress stop
    return new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
  }
}
