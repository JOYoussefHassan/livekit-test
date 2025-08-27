"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamPlatform = exports.TrackSource = exports.TrackKind = exports.ParticipantRole = void 0;
var ParticipantRole;
(function (ParticipantRole) {
    ParticipantRole["HOST"] = "host";
    ParticipantRole["MODERATOR"] = "moderator";
    ParticipantRole["PRESENTER"] = "presenter";
    ParticipantRole["ATTENDEE"] = "attendee";
})(ParticipantRole || (exports.ParticipantRole = ParticipantRole = {}));
var TrackKind;
(function (TrackKind) {
    TrackKind["AUDIO"] = "audio";
    TrackKind["VIDEO"] = "video";
})(TrackKind || (exports.TrackKind = TrackKind = {}));
var TrackSource;
(function (TrackSource) {
    TrackSource["CAMERA"] = "camera";
    TrackSource["MICROPHONE"] = "microphone";
    TrackSource["SCREEN_SHARE"] = "screen_share";
})(TrackSource || (exports.TrackSource = TrackSource = {}));
var StreamPlatform;
(function (StreamPlatform) {
    StreamPlatform["YOUTUBE"] = "youtube";
    StreamPlatform["FACEBOOK"] = "facebook";
    StreamPlatform["RTMP"] = "rtmp";
})(StreamPlatform || (exports.StreamPlatform = StreamPlatform = {}));
//# sourceMappingURL=index.js.map