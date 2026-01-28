"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const v1_1 = require("./stripe/v1");
const PORT = v1_1.config.server.port;
app_1.app.listen(PORT, () => {
    console.log(`🚀 Node server listening on http://localhost:${PORT}`);
    console.log(`📋 Environment: ${v1_1.config.server.nodeEnv}`);
});
//# sourceMappingURL=server.js.map