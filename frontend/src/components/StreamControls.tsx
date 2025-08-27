import React, { useState } from 'react';
import styled from 'styled-components';
import { StreamPlatform } from '../types';

interface StreamControlsProps {
  canStream: boolean;
  canStopStream: boolean;
  isStreaming: boolean;
  onStartStream: (platform?: StreamPlatform, platformName?: string, rtmpUrl?: string, streamKey?: string) => void;
  onStopStream: () => void;
}

const ControlsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  margin: 20px auto;
`;

const ControlsHeader = styled.h3`
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
`;

const StreamButton = styled.button<{ variant: 'start' | 'stop' }>`
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  ${props => props.variant === 'start' ? `
    background: #10b981;
    color: white;
    
    &:hover:not(:disabled) {
      background: #059669;
      transform: translateY(-1px);
    }
  ` : `
    background: #ef4444;
    color: white;
    
    &:hover:not(:disabled) {
      background: #dc2626;
      transform: translateY(-1px);
    }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }

  &:active {
    transform: translateY(0);
  }
`;

const PlatformSelector = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PlatformLabel = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #555;
`;

const PlatformSelect = styled.select`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }
`;

const CustomPlatformInputs = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }

  &::placeholder {
    color: #999;
  }
`;

const StatusIndicator = styled.div<{ isStreaming: boolean }>`
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-weight: 500;
  
  ${props => props.isStreaming ? `
    background: rgba(16, 185, 129, 0.1);
    color: #059669;
    border: 1px solid rgba(16, 185, 129, 0.3);
  ` : `
    background: rgba(107, 114, 128, 0.1);
    color: #6b7280;
    border: 1px solid rgba(107, 114, 128, 0.3);
  `}
`;

const NoPermissionMessage = styled.div`
  padding: 16px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 8px;
  color: #dc2626;
  text-align: center;
  font-weight: 500;
`;

const PlatformHelperText = styled.div`
  padding: 12px;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.3);
  border-radius: 6px;
  color: #1d4ed8;
  font-size: 12px;
  line-height: 1.4;
  margin-top: 8px;
`;

export const StreamControls: React.FC<StreamControlsProps> = ({
  canStream,
  canStopStream,
  isStreaming,
  onStartStream,
  onStopStream
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<StreamPlatform | ''>('');
  const [customPlatformName, setCustomPlatformName] = useState('');
  const [rtmpUrl, setRtmpUrl] = useState('');
  const [streamKey, setStreamKey] = useState('');
  const [facebookStreamKey, setFacebookStreamKey] = useState('');
  const [facebookServerUrl, setFacebookServerUrl] = useState('rtmps://live-api-s.facebook.com:443/rtmp/');

  const handleStartStream = () => {
    if (!selectedPlatform) return;

    const platform = selectedPlatform as StreamPlatform;
    let platformName = customPlatformName;
    let finalRtmpUrl = rtmpUrl;
    let finalStreamKey = streamKey;
    
    if (platform === StreamPlatform.FACEBOOK) {
      platformName = customPlatformName || 'Facebook Live';
      finalRtmpUrl = facebookServerUrl;
      finalStreamKey = facebookStreamKey;
    } else if (platform === StreamPlatform.RTMP && !platformName) {
      platformName = 'Custom RTMP';
    }

    onStartStream(
      platform,
      platformName || undefined,
      (platform === StreamPlatform.RTMP || platform === StreamPlatform.FACEBOOK) ? finalRtmpUrl : undefined,
      (platform === StreamPlatform.RTMP || platform === StreamPlatform.FACEBOOK) ? finalStreamKey : undefined
    );
  };

  const handleStopStream = () => {
    onStopStream();
  };

  const isRtmpSelected = selectedPlatform === StreamPlatform.RTMP;
  const isFacebookSelected = selectedPlatform === StreamPlatform.FACEBOOK;
  const canStartStream = canStream && selectedPlatform && (
    (!isRtmpSelected && !isFacebookSelected) || 
    (isRtmpSelected && rtmpUrl && streamKey) ||
    (isFacebookSelected && facebookServerUrl && facebookStreamKey)
  );

  if (!canStream) {
    return (
      <ControlsContainer>
        <ControlsHeader>Stream Controls</ControlsHeader>
        <NoPermissionMessage>
          You don't have permission to start a live stream
        </NoPermissionMessage>
      </ControlsContainer>
    );
  }

  return (
    <ControlsContainer>
      <ControlsHeader>Stream Controls</ControlsHeader>
      
      <StatusIndicator isStreaming={isStreaming}>
        {isStreaming ? 'Currently Streaming Live' : 'Not Streaming'}
      </StatusIndicator>

      {!isStreaming ? (
        <PlatformSelector>
          <PlatformLabel>Select Streaming Platform:</PlatformLabel>
          <PlatformSelect
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value as StreamPlatform | '')}
          >
            <option value="">Choose platform...</option>
            <option value={StreamPlatform.YOUTUBE}>YouTube</option>
            <option value={StreamPlatform.FACEBOOK}>Facebook</option>
            <option value={StreamPlatform.RTMP}>Custom RTMP</option>
          </PlatformSelect>

          {selectedPlatform && (
            <CustomPlatformInputs>
              <Input
                type="text"
                placeholder="Custom platform name (optional)"
                value={customPlatformName}
                onChange={(e) => setCustomPlatformName(e.target.value)}
              />

              {isRtmpSelected && (
                <>
                  <Input
                    type="text"
                    placeholder="RTMP URL *"
                    value={rtmpUrl}
                    onChange={(e) => setRtmpUrl(e.target.value)}
                    required
                  />
                  <Input
                    type="text"
                    placeholder="Stream Key *"
                    value={streamKey}
                    onChange={(e) => setStreamKey(e.target.value)}
                    required
                  />
                </>
              )}

              {isFacebookSelected && (
                <>
                  <PlatformHelperText>
                    <strong>Facebook Live Setup:</strong><br/>
                    1. Go to Facebook → Create → Live Video<br/>
                    2. Copy the "Server URL" and "Stream Key"<br/>
                    3. Paste them below to start streaming
                  </PlatformHelperText>
                  <Input
                    type="text"
                    placeholder="Facebook Server URL * (e.g., rtmps://live-api-s.facebook.com:443/rtmp/)"
                    value={facebookServerUrl}
                    onChange={(e) => setFacebookServerUrl(e.target.value)}
                    required
                  />
                  <Input
                    type="password"
                    placeholder="Facebook Stream Key *"
                    value={facebookStreamKey}
                    onChange={(e) => setFacebookStreamKey(e.target.value)}
                    required
                  />
                </>
              )}
            </CustomPlatformInputs>
          )}

          <StreamButton
            variant="start"
            onClick={handleStartStream}
            disabled={!canStartStream}
          >
            Start Live Stream
          </StreamButton>
        </PlatformSelector>
      ) : (
        canStopStream && (
          <StreamButton
            variant="stop"
            onClick={handleStopStream}
          >
            Stop Live Stream
          </StreamButton>
        )
      )}
    </ControlsContainer>
  );
};
