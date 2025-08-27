"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStreamRoutes = createStreamRoutes;
const express_1 = require("express");
function createStreamRoutes(streamController) {
    const router = (0, express_1.Router)();
    router.post('/start', streamController.startStream);
    router.post('/stop', streamController.stopStream);
    router.get('/:roomId/status', streamController.getStreamStatus);
    router.get('/:roomId/active', streamController.isStreamActive);
    return router;
}
//# sourceMappingURL=streamRoutes.js.map