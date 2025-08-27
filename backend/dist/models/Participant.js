"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Participant = void 0;
const index_1 = require("@interfaces/index");
class Participant {
    constructor(id, identity, name, role, permissions, joinedAt = new Date(), isConnected = true) {
        this.id = id;
        this.identity = identity;
        this.name = name;
        this.role = role;
        this.permissions = permissions;
        this.joinedAt = joinedAt;
        this.isConnected = isConnected;
    }
    static createHost(id, identity, name) {
        return new Participant(id, identity, name, index_1.ParticipantRole.HOST, {
            canStream: true,
            canStopStream: true,
            canManageParticipants: true,
            canShareScreen: true,
            canMuteOthers: true
        });
    }
    static createModerator(id, identity, name) {
        return new Participant(id, identity, name, index_1.ParticipantRole.MODERATOR, {
            canStream: true,
            canStopStream: true,
            canManageParticipants: true,
            canShareScreen: true,
            canMuteOthers: true
        });
    }
    static createPresenter(id, identity, name) {
        return new Participant(id, identity, name, index_1.ParticipantRole.PRESENTER, {
            canStream: true,
            canStopStream: false,
            canManageParticipants: false,
            canShareScreen: true,
            canMuteOthers: false
        });
    }
    static createAttendee(id, identity, name) {
        return new Participant(id, identity, name, index_1.ParticipantRole.ATTENDEE, {
            canStream: false,
            canStopStream: false,
            canManageParticipants: false,
            canShareScreen: false,
            canMuteOthers: false
        });
    }
    canPerformAction(action) {
        return this.permissions[action];
    }
}
exports.Participant = Participant;
//# sourceMappingURL=Participant.js.map