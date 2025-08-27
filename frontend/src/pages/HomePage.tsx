import React, { useState } from 'react';
import styled from 'styled-components';
import { useLiveKit } from '../contexts/LiveKitContext';
import { ParticipantRole, IRoom, IParticipant } from '../types';

interface HomePageProps {
  onJoinRoom: (room: IRoom, participant: IParticipant, token: string) => void;
}

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const Card = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  max-width: 500px;
  width: 100%;
`;

const Title = styled.h1`
  text-align: center;
  color: #333;
  margin: 0 0 32px 0;
  font-size: 28px;
  font-weight: 600;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #555;
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Select = styled.select`
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 20px;
`;

const Button = styled.button<{ variant: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 14px 20px;
  border-radius: 8px;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  ${props => props.variant === 'primary' ? `
    background: #667eea;
    color: white;
    
    &:hover:not(:disabled) {
      background: #5a67d8;
      transform: translateY(-1px);
    }
  ` : `
    background: #f7fafc;
    color: #4a5568;
    border: 1px solid #e2e8f0;
    
    &:hover:not(:disabled) {
      background: #edf2f7;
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

const ErrorMessage = styled.div`
  padding: 12px 16px;
  background: #fed7d7;
  border: 1px solid #fc8181;
  border-radius: 8px;
  color: #c53030;
  font-size: 14px;
`;

const LoadingSpinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid #ffffff;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
  margin-right: 8px;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

export const HomePage: React.FC<HomePageProps> = ({ onJoinRoom }) => {
  const { connectToRoom } = useLiveKit();
  const [formData, setFormData] = useState({
    roomName: '',
    participantName: '',
    role: ParticipantRole.ATTENDEE as ParticipantRole,
    isCreating: true
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(null);
  };

  const handleModeChange = (isCreating: boolean) => {
    setFormData({
      ...formData,
      isCreating,
      role: isCreating ? ParticipantRole.HOST : ParticipantRole.ATTENDEE
    });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.roomName.trim() || !formData.participantName.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
      
      if (formData.isCreating) {
        // Create new room
        const response = await fetch(`${backendUrl}/api/rooms`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.roomName,
            hostId: Date.now().toString(),
            hostName: formData.participantName,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create room');
        }

        const { room, token } = await response.json();
        
        // Find the host participant
        const hostParticipant = room.participants.find((p: IParticipant) => p.id === room.hostId);
        
        if (!hostParticipant) {
          throw new Error('Host participant not found');
        }

        // Connect to LiveKit room
        const wsUrl = process.env.REACT_APP_LIVEKIT_WS_URL || 'wss://livekit-dev.example.com';
        await connectToRoom(token, wsUrl, room, hostParticipant);

        onJoinRoom(room, hostParticipant, token);
      } else {
        // Join existing room (create if it doesn't exist)
        const participantId = Date.now().toString();
        
        // First try to join the room
        let response = await fetch(`${backendUrl}/api/rooms/${formData.roomName}/join`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            participantId,
            participantName: formData.participantName,
            role: formData.role,
          }),
        });

        // If room doesn't exist, create it automatically
        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.error === 'Room not found') {
            // Auto-create the room
            const createResponse = await fetch(`${backendUrl}/api/rooms`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                name: formData.roomName,
                hostId: formData.roomName, // Use room name as host ID
                hostName: 'Room Creator',
              }),
            });

            if (!createResponse.ok) {
              throw new Error('Failed to create room automatically');
            }

            // Now try to join again
            response = await fetch(`${backendUrl}/api/rooms/${formData.roomName}/join`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                participantId,
                participantName: formData.participantName,
                role: formData.role,
              }),
            });
          }
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to join room');
          }
        }

        const { participant, token } = await response.json();
        
        // Get room data
        const roomResponse = await fetch(`${backendUrl}/api/rooms/${formData.roomName}`);
        if (!roomResponse.ok) {
          throw new Error('Failed to get room data');
        }
        
        const { room } = await roomResponse.json();
        
        // Connect to LiveKit room
        const wsUrl = process.env.REACT_APP_LIVEKIT_WS_URL || 'wss://livekit-dev.example.com';
        await connectToRoom(token, wsUrl, room, participant);
        
        onJoinRoom(room, participant, token);
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <Card>
        <Title>LiveKit Meeting</Title>
        
        <ButtonGroup>
          <Button
            type="button"
            variant={formData.isCreating ? 'primary' : 'secondary'}
            onClick={() => handleModeChange(true)}
          >
            Create Room
          </Button>
          <Button
            type="button"
            variant={!formData.isCreating ? 'primary' : 'secondary'}
            onClick={() => handleModeChange(false)}
          >
            Join Room
          </Button>
        </ButtonGroup>

        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="roomName">
              {formData.isCreating ? 'Room Name' : 'Room ID'}
            </Label>
            <Input
              id="roomName"
              name="roomName"
              type="text"
              value={formData.roomName}
              onChange={handleInputChange}
              placeholder={formData.isCreating ? 'Enter room name' : 'Enter room ID'}
              required
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="participantName">Your Name</Label>
            <Input
              id="participantName"
              name="participantName"
              type="text"
              value={formData.participantName}
              onChange={handleInputChange}
              placeholder="Enter your name"
              required
            />
          </InputGroup>

          {!formData.isCreating && (
            <InputGroup>
              <Label htmlFor="role">Role</Label>
              <Select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleInputChange}
              >
                <option value={ParticipantRole.ATTENDEE}>Attendee</option>
                <option value={ParticipantRole.PRESENTER}>Presenter</option>
                <option value={ParticipantRole.MODERATOR}>Moderator</option>
              </Select>
            </InputGroup>
          )}

          {error && <ErrorMessage>{error}</ErrorMessage>}

          <Button
            type="submit"
            variant="primary"
            disabled={isLoading}
          >
            {isLoading && <LoadingSpinner />}
            {isLoading 
              ? (formData.isCreating ? 'Creating...' : 'Joining...') 
              : (formData.isCreating ? 'Create & Join Room' : 'Join Room')
            }
          </Button>
        </Form>
      </Card>
    </Container>
  );
};
