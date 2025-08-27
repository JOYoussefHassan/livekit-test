import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

interface StreamHealth {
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

interface DetailedStatus {
  isLive: boolean;
  startTime?: Date;
  duration?: number;
  platform?: string;
  platformName?: string;
  streamId?: string;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'failed';
  lastHeartbeat?: Date;
  errorCount: number;
  totalUptime: number;
}

interface StreamMonitorProps {
  roomId: string;
  isStreaming: boolean;
  refreshInterval?: number;
}

const MonitorContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin: 20px 0;
  max-width: 600px;
`;

const MonitorHeader = styled.h3`
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusBadge = styled.span<{ status: 'healthy' | 'degraded' | 'unhealthy' | 'inactive' }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  
  ${props => {
    switch (props.status) {
      case 'healthy':
        return 'background: #10b981; color: white;';
      case 'degraded':
        return 'background: #f59e0b; color: white;';
      case 'unhealthy':
        return 'background: #ef4444; color: white;';
      default:
        return 'background: #6b7280; color: white;';
    }
  }}
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin: 16px 0;
`;

const MetricCard = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
  margin-bottom: 4px;
`;

const MetricValue = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
`;

const HealthChecks = styled.div`
  margin-top: 16px;
`;

const HealthCheck = styled.div<{ passed: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 14px;
  
  &::before {
    content: '${props => props.passed ? '✅' : '❌'}';
    font-size: 16px;
  }
  
  color: ${props => props.passed ? '#059669' : '#dc2626'};
`;

const RefreshButton = styled.button`
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #4f46e5;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LastUpdated = styled.div`
  font-size: 12px;
  color: #6b7280;
  margin-top: 12px;
  text-align: center;
`;

const HealthDetails = styled.div`
  margin-top: 12px;
  font-size: 14px;
  color: #6b7280;
`;

export const StreamMonitor: React.FC<StreamMonitorProps> = ({
  roomId,
  isStreaming,
  refreshInterval = 10000
}) => {
  const [health, setHealth] = useState<StreamHealth | null>(null);
  const [detailedStatus, setDetailedStatus] = useState<DetailedStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchStreamData = async () => {
    if (!isStreaming) {
      setHealth(null);
      setDetailedStatus(null);
      return;
    }

    setLoading(true);
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
      
      // Fetch health check
      const healthResponse = await fetch(`${backendUrl}/api/streams/${roomId}/health`);
      if (healthResponse.ok) {
        const { healthCheck } = await healthResponse.json();
        setHealth(healthCheck);
      }

      // Fetch detailed status
      const statusResponse = await fetch(`${backendUrl}/api/streams/${roomId}/detailed`);
      if (statusResponse.ok) {
        const { detailedStatus } = await statusResponse.json();
        setDetailedStatus(detailedStatus);
      }

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch stream data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStreamData();
    
    if (isStreaming) {
      const interval = setInterval(fetchStreamData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [roomId, isStreaming, refreshInterval]);

  const formatUptime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  if (!isStreaming) {
    return (
      <MonitorContainer>
        <MonitorHeader>
          Stream Monitor
          <StatusBadge status="inactive">Not Streaming</StatusBadge>
        </MonitorHeader>
        <p>Start a live stream to monitor its status and health.</p>
      </MonitorContainer>
    );
  }

  return (
    <MonitorContainer>
      <MonitorHeader>
        Stream Monitor
        {health && (
          <StatusBadge status={health.status}>
            {health.status}
          </StatusBadge>
        )}
        <RefreshButton onClick={fetchStreamData} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </RefreshButton>
      </MonitorHeader>

      {detailedStatus && (
        <MetricsGrid>
          <MetricCard>
            <MetricLabel>Status</MetricLabel>
            <MetricValue>{detailedStatus.connectionStatus}</MetricValue>
          </MetricCard>
          
          <MetricCard>
            <MetricLabel>Uptime</MetricLabel>
            <MetricValue>{formatUptime(detailedStatus.totalUptime)}</MetricValue>
          </MetricCard>
          
          <MetricCard>
            <MetricLabel>Platform</MetricLabel>
            <MetricValue>{detailedStatus.platformName || detailedStatus.platform || 'N/A'}</MetricValue>
          </MetricCard>
          
          <MetricCard>
            <MetricLabel>Errors</MetricLabel>
            <MetricValue>{detailedStatus.errorCount}</MetricValue>
          </MetricCard>
        </MetricsGrid>
      )}

      {health && (
        <HealthChecks>
          <h4>Health Checks</h4>
          <HealthCheck passed={health.checks.streamActive}>
            Stream Active
          </HealthCheck>
          <HealthCheck passed={health.checks.connectionStable}>
            Connection Stable
          </HealthCheck>
          <HealthCheck passed={health.checks.recentErrors}>
            No Recent Errors
          </HealthCheck>
          <HealthCheck passed={health.checks.uptimeGood}>
            Good Uptime
          </HealthCheck>
          
          {health.details && (
            <HealthDetails>
              {health.details}
            </HealthDetails>
          )}
        </HealthChecks>
      )}

      {lastUpdate && (
        <LastUpdated>
          Last updated: {lastUpdate.toLocaleTimeString()}
        </LastUpdated>
      )}
    </MonitorContainer>
  );
};
