import { app } from './app';
import { config } from './stripe/v1';

const PORT = config.server.port;

app.listen(PORT, () => {
  console.log(`🚀 Node server listening on http://localhost:${PORT}`);
  console.log(`📋 Environment: ${config.server.nodeEnv}`);
});
