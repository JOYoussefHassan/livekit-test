import React, { useState } from 'react';
import styled from 'styled-components';
import { useLiveKit } from '../contexts/LiveKitContext';
import { LiveIndicator } from './LiveIndicator';
import { StreamControls } from './StreamControls';
import { StreamMonitor } from './StreamMonitor';
import { IRoom, IParticipant, StreamPlatform } from '../types';

interface MeetingRoomProps {
  room: IRoom;
  currentParticipant: IParticipant;
  onLeaveRoom: () => void;
}

const RoomContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
`;

const RoomHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
`;

const RoomTitle = styled.h1`
  color: white;
  margin: 0;
  font-size: 24px;
  font-weight: 600;
`;

const RoomInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ParticipantInfo = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
`;

const LeaveButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  min-height: calc(100vh - 100px);
`;

const VideoContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  width: 100%;
  max-width: 1200px;
  margin-bottom: 40px;
`;

const VideoTile = styled.div`
  aspect-ratio: 16/9;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
`;

const VideoPlaceholder = styled.div`
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
`;

const ParticipantName = styled.div`
  position: absolute;
  bottom: 12px;
  left: 12px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
`;

const RoleBadge = styled.span<{ role: string }>`
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  margin-left: 8px;
  
  ${props => {
    switch (props.role) {
      case 'host':
        return 'background: #ef4444; color: white;';
      case 'moderator':
        return 'background: #f59e0b; color: white;';
      case 'presenter':
        return 'background: #10b981; color: white;';
      default:
        return 'background: #6b7280; color: white;';
    }
  }}
`;

const ParticipantsList = styled.div`
  width: 100%;
  max-width: 800px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
`;

const ParticipantsHeader = styled.h3`
  color: white;
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
`;

const ParticipantItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  margin-bottom: 8px;
  color: white;

  &:last-child {
    margin-bottom: 0;
  }
`;

const ConnectionStatus = styled.div<{ connected: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.connected ? '#10b981' : '#ef4444'};
`;

const ParticipantActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusText = styled.span`
  font-size: 12px;
  opacity: 0.8;
`;

export const MeetingRoom: React.FC<MeetingRoomProps> = ({
  room,
  currentParticipant,
  onLeaveRoom
}) => {
  const { 
    participants, 
    allParticipants,
    streamStatus, 
    startStream, 
    stopStream,
    disconnectFromRoom
  } = useLiveKit();

  const [isStoppingStream, setIsStoppingStream] = useState(false);
  const [isStartingStream, setIsStartingStream] = useState(false);

  // Use allParticipants from LiveKit context, fallback to room.participants if empty
  const displayParticipants = allParticipants.length > 0 ? allParticipants : room.participants;

  console.log('MeetingRoom render:', {
    allParticipants: allParticipants.length,
    roomParticipants: room.participants.length,
    displayParticipants: displayParticipants.length,
    usingFallback: allParticipants.length === 0
  });

  const handleLeaveRoom = async () => {
    try {
      // Notify backend that participant is leaving
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
      await fetch(`${backendUrl}/api/rooms/${room.id}/participants/${currentParticipant.id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error notifying backend about leaving room:', error);
    }
    
    // Disconnect from LiveKit room
    disconnectFromRoom();
    // Then call the parent callback to update app state
    onLeaveRoom();
  };

  const handleStartStream = async (
    platform?: StreamPlatform, 
    platformName?: string, 
    rtmpUrl?: string, 
    streamKey?: string
  ) => {
    setIsStartingStream(true);
    try {
      await startStream(platform, platformName, rtmpUrl, streamKey);
    } catch (error) {
      console.error('Failed to start stream:', error);
      alert('Failed to start stream: ' + (error as Error).message);
    } finally {
      setIsStartingStream(false);
    }
  };

  const handleStopStream = async () => {
    setIsStoppingStream(true);
    try {
      await stopStream();
    } catch (error) {
      console.error('Failed to stop stream:', error);
      alert('Failed to stop stream: ' + (error as Error).message);
    } finally {
      setIsStoppingStream(false);
    }
  };

  const canStream = currentParticipant.permissions.canStream;
  const canStopStream = currentParticipant.permissions.canStopStream;

  return (
    <RoomContainer>
      <LiveIndicator
        isLive={streamStatus.isLive}
        duration={streamStatus.duration}
        platform={streamStatus.platform}
        platformName={streamStatus.platformName}
        onStopStream={canStopStream ? handleStopStream : undefined}
        canStopStream={canStopStream && !isStoppingStream}
      />

      <RoomHeader>
        <RoomInfo>
          <RoomTitle>{room.name}</RoomTitle>
          <ParticipantInfo>
            {displayParticipants.length} participant{displayParticipants.length !== 1 ? 's' : ''}
          </ParticipantInfo>
        </RoomInfo>
        <LeaveButton onClick={handleLeaveRoom}>
          Leave Room
        </LeaveButton>
      </RoomHeader>

      <MainContent>
        <VideoContainer>
          {/* Local participant video */}
          <VideoTile>
            <VideoPlaceholder>
              <div>📹</div>
              <div>Your Video</div>
            </VideoPlaceholder>
            <ParticipantName>
              {currentParticipant.name} (You)
              <RoleBadge role={currentParticipant.role}>
                {currentParticipant.role}
              </RoleBadge>
            </ParticipantName>
          </VideoTile>

          {/* Remote participants videos */}
          {participants.map((participant) => (
            <VideoTile key={participant.identity}>
              <VideoPlaceholder>
                <div>📹</div>
                <div>Remote Video</div>
              </VideoPlaceholder>
              <ParticipantName>
                {participant.name || participant.identity}
              </ParticipantName>
            </VideoTile>
          ))}
        </VideoContainer>

        <ParticipantsList>
          <ParticipantsHeader>Participants</ParticipantsHeader>
          {displayParticipants.map((participant) => (
            <ParticipantItem key={participant.id}>
              <div>
                <strong>{participant.name}</strong>
                {participant.id === currentParticipant.id && ' (You)'}
                <RoleBadge role={participant.role}>
                  {participant.role}
                </RoleBadge>
              </div>
              <ParticipantActions>
                <ConnectionStatus connected={participant.isConnected} />
                <StatusText>
                  {participant.isConnected ? 'Connected' : 'Disconnected'}
                </StatusText>
              </ParticipantActions>
            </ParticipantItem>
          ))}
        </ParticipantsList>

        <StreamControls
          canStream={canStream}
          canStopStream={canStopStream}
          isStreaming={streamStatus.isLive}
          onStartStream={handleStartStream}
          onStopStream={handleStopStream}
        />

        <StreamMonitor
          roomId={room.id}
          isStreaming={streamStatus.isLive}
        />
      </MainContent>
    </RoomContainer>
  );
};
