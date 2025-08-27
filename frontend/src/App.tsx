import React, { useState } from 'react';
import { LiveKitProvider } from './contexts/LiveKitContext';
import { HomePage } from './pages';
import { MeetingRoom } from './components';
import { IRoom, IParticipant } from './types';

interface AppState {
  room: IRoom | null;
  participant: IParticipant | null;
  token: string | null;
}

function App() {
  const [appState, setAppState] = useState<AppState>({
    room: null,
    participant: null,
    token: null,
  });

  const handleJoinRoom = (room: IRoom, participant: IParticipant, token: string) => {
    setAppState({ room, participant, token });
  };

  const handleLeaveRoom = () => {
    setAppState({ room: null, participant: null, token: null });
  };

  return (
    <LiveKitProvider>
      <div className="App">
        {appState.room && appState.participant && appState.token ? (
          <MeetingRoom
            room={appState.room}
            currentParticipant={appState.participant}
            onLeaveRoom={handleLeaveRoom}
          />
        ) : (
          <HomePage onJoinRoom={handleJoinRoom} />
        )}
      </div>
    </LiveKitProvider>
  );
}

export default App;
