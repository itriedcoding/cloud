import { createApp } from './app';
import { config } from './config';

const app = createApp();
app
  .listen({ port: config.port, host: '0.0.0.0' })
  .then(() => app.log.info({ port: config.port }, 'Compute Orchestrator listening'));
