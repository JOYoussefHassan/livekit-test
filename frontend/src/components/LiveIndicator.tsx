import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { StreamPlatform } from '../types';

interface LiveIndicatorProps {
  isLive: boolean;
  duration?: number;
  platform?: StreamPlatform;
  platformName?: string;
  onStopStream?: () => void;
  canStopStream?: boolean;
}

const LiveIndicatorContainer = styled.div<{ isLive: boolean }>`
  display: ${props => props.isLive ? 'flex' : 'none'};
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 8px;
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const LiveBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ff4444;
  color: white;
  padding: 4px 12px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 8px rgba(255, 68, 68, 0.3);
`;

const LiveDot = styled.div`
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
  animation: pulse 2s infinite;

  @keyframes pulse {
    0% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.7;
      transform: scale(1.1);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }
`;

const Timer = styled.div`
  color: white;
  font-family: 'Courier New', monospace;
  font-size: 16px;
  font-weight: 500;
  min-width: 80px;
`;

const PlatformInfo = styled.div`
  position: relative;
  cursor: pointer;
`;

const PlatformLabel = styled.div`
  color: #ccc;
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    color: white;
  }
`;

const PlatformTooltip = styled.div<{ show: boolean }>`
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-top: 8px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.9);
  color: white;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  opacity: ${props => props.show ? 1 : 0};
  visibility: ${props => props.show ? 'visible' : 'hidden'};
  transition: all 0.2s ease;
  z-index: 1001;
  border: 1px solid rgba(255, 255, 255, 0.2);

  &::before {
    content: '';
    position: absolute;
    top: -6px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-bottom: 6px solid rgba(0, 0, 0, 0.9);
  }
`;

const StopButton = styled.button`
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.5);
  }

  &:active {
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const formatDuration = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const getPlatformDisplayName = (platform?: StreamPlatform, platformName?: string): string => {
  if (platformName) return platformName;
  
  switch (platform) {
    case StreamPlatform.YOUTUBE:
      return 'YouTube';
    case StreamPlatform.FACEBOOK:
      return 'Facebook';
    case StreamPlatform.RTMP:
      return 'RTMP';
    default:
      return 'Live Stream';
  }
};

export const LiveIndicator: React.FC<LiveIndicatorProps> = ({
  isLive,
  duration = 0,
  platform,
  platformName,
  onStopStream,
  canStopStream = false
}) => {
  const [currentDuration, setCurrentDuration] = useState(duration);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    if (!isLive) {
      setCurrentDuration(0);
      return;
    }

    const interval = setInterval(() => {
      setCurrentDuration(prev => prev + 1000);
    }, 1000);

    return () => clearInterval(interval);
  }, [isLive]);

  useEffect(() => {
    setCurrentDuration(duration);
  }, [duration]);

  const handleStopStream = () => {
    if (onStopStream && canStopStream) {
      onStopStream();
    }
  };

  if (!isLive) return null;

  return (
    <LiveIndicatorContainer isLive={isLive}>
      <LiveBadge>
        <LiveDot />
        LIVE
      </LiveBadge>
      
      <Timer>
        {formatDuration(currentDuration)}
      </Timer>

      {(platform || platformName) && (
        <PlatformInfo
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <PlatformLabel>
            {getPlatformDisplayName(platform, platformName)}
          </PlatformLabel>
          <PlatformTooltip show={showTooltip}>
            Streaming to {getPlatformDisplayName(platform, platformName)}
          </PlatformTooltip>
        </PlatformInfo>
      )}

      {canStopStream && onStopStream && (
        <StopButton onClick={handleStopStream}>
          Stop Stream
        </StopButton>
      )}
    </LiveIndicatorContainer>
  );
};
