"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRoomRoutes = createRoomRoutes;
const express_1 = require("express");
function createRoomRoutes(roomController) {
    const router = (0, express_1.Router)();
    router.post('/', roomController.createRoom);
    router.get('/:roomId', roomController.getRoom);
    router.post('/:roomId/join', roomController.joinRoom);
    router.delete('/:roomId/participants/:participantId', roomController.leaveRoom);
    router.delete('/:roomId', roomController.deleteRoom);
    return router;
}
//# sourceMappingURL=roomRoutes.js.map