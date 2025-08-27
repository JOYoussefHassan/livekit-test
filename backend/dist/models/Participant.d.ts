import { IParticipant, ParticipantRole, ParticipantPermissions } from '@interfaces/index';
export declare class Participant implements IParticipant {
    id: string;
    identity: string;
    name: string;
    role: ParticipantRole;
    permissions: ParticipantPermissions;
    joinedAt: Date;
    isConnected: boolean;
    constructor(id: string, identity: string, name: string, role: ParticipantRole, permissions: ParticipantPermissions, joinedAt?: Date, isConnected?: boolean);
    static createHost(id: string, identity: string, name: string): Participant;
    static createModerator(id: string, identity: string, name: string): Participant;
    static createPresenter(id: string, identity: string, name: string): Participant;
    static createAttendee(id: string, identity: string, name: string): Participant;
    canPerformAction(action: keyof ParticipantPermissions): boolean;
}
//# sourceMappingURL=Participant.d.ts.map