import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Room, RoomEvent, RemoteParticipant } from 'livekit-client';
import { io, Socket } from 'socket.io-client';
import { IRoom, IParticipant, IStreamStatus } from '../types';

interface LiveKitContextType {
  room: Room | null;
  roomData: IRoom | null;
  participants: RemoteParticipant[];
  allParticipants: IParticipant[]; // Complete list including current participant
  currentParticipant: IParticipant | null;
  streamStatus: IStreamStatus;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connectToRoom: (token: string, wsUrl: string, roomData: IRoom, participant: IParticipant) => Promise<void>;
  disconnectFromRoom: () => void;
  startStream: (platform?: string, platformName?: string, rtmpUrl?: string, streamKey?: string) => Promise<void>;
  stopStream: () => Promise<void>;
}

const LiveKitContext = createContext<LiveKitContextType | undefined>(undefined);

interface LiveKitProviderProps {
  children: ReactNode;
  backendUrl?: string;
}

export const LiveKitProvider: React.FC<LiveKitProviderProps> = ({ 
  children, 
  backendUrl = 'http://localhost:3001' 
}) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [roomData, setRoomData] = useState<IRoom | null>(null);
  const [participants, setParticipants] = useState<RemoteParticipant[]>([]);
  const [allParticipants, setAllParticipants] = useState<IParticipant[]>([]);
  const [currentParticipant, setCurrentParticipant] = useState<IParticipant | null>(null);
  const [streamStatus, setStreamStatus] = useState<IStreamStatus>({ isLive: false });
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Initialize Socket.IO connection
    const socketConnection = io(backendUrl);
    setSocket(socketConnection);

    socketConnection.on('connect', () => {
      console.log('Connected to backend');
    });

    socketConnection.on('stream-status-changed', (data: { isLive: boolean; streamData?: any }) => {
      setStreamStatus(prevStatus => ({
        ...prevStatus,
        isLive: data.isLive,
        ...(data.streamData || {})
      }));
    });

    socketConnection.on('participant-joined', (participant: IParticipant) => {
      console.log('WebSocket: Participant joined room:', participant);
      setAllParticipants(prev => {
        const exists = prev.find(p => p.id === participant.id);
        if (exists) {
          console.log('Participant already exists, not adding');
          return prev;
        }
        console.log('Adding new participant to list');
        const newList = [...prev, participant];
        console.log('New participant list:', newList);
        return newList;
      });
    });

    socketConnection.on('participant-left', (participantId: string) => {
      console.log('WebSocket: Participant left room:', participantId);
      setAllParticipants(prev => {
        const newList = prev.filter(p => p.id !== participantId);
        console.log('Updated participant list after removal:', newList);
        return newList;
      });
    });

    socketConnection.on('participants-updated', (participants: IParticipant[]) => {
      console.log('WebSocket: Participants list updated:', participants);
      // Only update if we have participants data and we're connected to a room
      if (participants && participants.length >= 0) {
        setAllParticipants(participants);
      }
    });

    socketConnection.on('disconnect', () => {
      console.log('Disconnected from backend');
    });

    return () => {
      socketConnection.disconnect();
    };
  }, [backendUrl]);

  const connectToRoom = async (token: string, wsUrl: string, roomData: IRoom, participant: IParticipant) => {
    if (isConnecting) return;
    
    setIsConnecting(true);
    setError(null);

    try {
      const newRoom = new Room();
      
      // Set up room event listeners
      newRoom.on(RoomEvent.Connected, () => {
        console.log('Connected to room');
        setIsConnected(true);
        setRoomData(roomData);
        setCurrentParticipant(participant);
        
        // Initialize all participants with current participant and room data
        const initialParticipants = roomData.participants || [];
        console.log('Setting initial participants:', initialParticipants);
        setAllParticipants(initialParticipants);
        
        // Join socket room for real-time updates with a slight delay to ensure socket is ready
        setTimeout(() => {
          if (socket && socket.connected) {
            console.log('Joining socket room:', roomData.id);
            socket.emit('join-room', roomData.id);
          } else {
            console.warn('Socket not connected when trying to join room');
          }
        }, 100);
      });

      newRoom.on(RoomEvent.ParticipantConnected, (participant) => {
        console.log('Participant connected:', participant);
        setParticipants(prev => [...prev, participant]);
      });

      newRoom.on(RoomEvent.ParticipantDisconnected, (participant) => {
        console.log('Participant disconnected:', participant);
        setParticipants(prev => prev.filter(p => p.identity !== participant.identity));
      });

      newRoom.on(RoomEvent.Disconnected, () => {
        console.log('Disconnected from room');
        setIsConnected(false);
        setRoom(null);
        setParticipants([]);
      });

      // Connect to the room
      await newRoom.connect(wsUrl, token);

      setRoom(newRoom);
      setParticipants(Array.from(newRoom.remoteParticipants.values()));

      // Fetch initial stream status
      await fetchStreamStatus(roomData.id);

    } catch (err) {
      console.error('Failed to connect to room:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to room');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectFromRoom = () => {
    if (room) {
      room.disconnect();
      
      // Leave socket room
      if (socket && roomData) {
        socket.emit('leave-room', roomData.id);
      }
    }
    
    setRoom(null);
    setRoomData(null);
    setCurrentParticipant(null);
    setParticipants([]);
    setAllParticipants([]);
    setIsConnected(false);
    setStreamStatus({ isLive: false });
  };

  const startStream = async (platform?: string, platformName?: string, rtmpUrl?: string, streamKey?: string) => {
    if (!roomData || !currentParticipant) {
      throw new Error('Not connected to a room');
    }

    try {
      const response = await fetch(`${backendUrl}/api/streams/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId: roomData.id,
          participantId: currentParticipant.id,
          platform,
          platformName,
          rtmpUrl,
          streamKey,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to start stream');
      }

      const { streamMetadata } = await response.json();
      
      setStreamStatus({
        isLive: true,
        startTime: new Date(streamMetadata.startTime),
        duration: 0,
        platform: streamMetadata.platform,
        platformName: streamMetadata.platformName,
      });

      // Emit socket event
      if (socket) {
        socket.emit('stream-started', {
          roomId: roomData.id,
          streamData: streamMetadata,
        });
      }

    } catch (err) {
      console.error('Failed to start stream:', err);
      throw err;
    }
  };

  const stopStream = async () => {
    if (!roomData || !currentParticipant) {
      throw new Error('Not connected to a room');
    }

    try {
      const response = await fetch(`${backendUrl}/api/streams/stop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId: roomData.id,
          participantId: currentParticipant.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to stop stream');
      }

      setStreamStatus({ isLive: false });

      // Emit socket event
      if (socket) {
        socket.emit('stream-stopped', {
          roomId: roomData.id,
        });
      }

    } catch (err) {
      console.error('Failed to stop stream:', err);
      throw err;
    }
  };

  const fetchStreamStatus = async (roomId: string) => {
    try {
      const response = await fetch(`${backendUrl}/api/streams/${roomId}/status`);
      if (response.ok) {
        const { status } = await response.json();
        setStreamStatus({
          ...status,
          startTime: status.startTime ? new Date(status.startTime) : undefined,
        });
      }
    } catch (err) {
      console.error('Failed to fetch stream status:', err);
    }
  };

  const value = {
    room,
    roomData,
    participants,
    allParticipants,
    currentParticipant,
    streamStatus,
    isConnected,
    isConnecting,
    error,
    connectToRoom,
    disconnectFromRoom,
    startStream,
    stopStream,
  };

  return (
    <LiveKitContext.Provider value={value}>
      {children}
    </LiveKitContext.Provider>
  );
};

export const useLiveKit = () => {
  const context = useContext(LiveKitContext);
  if (context === undefined) {
    throw new Error('useLiveKit must be used within a LiveKitProvider');
  }
  return context;
};
