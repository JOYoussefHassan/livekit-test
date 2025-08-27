"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Track = void 0;
class Track {
    constructor(id, participantId, kind, source, isEnabled = true, isMuted = false) {
        this.id = id;
        this.participantId = participantId;
        this.kind = kind;
        this.source = source;
        this.isEnabled = isEnabled;
        this.isMuted = isMuted;
    }
    enable() {
        this.isEnabled = true;
    }
    disable() {
        this.isEnabled = false;
    }
    mute() {
        this.isMuted = true;
    }
    unmute() {
        this.isMuted = false;
    }
    toggle() {
        this.isEnabled = !this.isEnabled;
    }
    toggleMute() {
        this.isMuted = !this.isMuted;
    }
}
exports.Track = Track;
//# sourceMappingURL=Track.js.map