import Fastify from 'fastify';
import pino from 'pino';
import { instancesRoutes } from './routes/instances';
import { MockProvider } from './providers/mock';

export function createApp() {
  const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
  const app = Fastify({ logger });
  const provider = new MockProvider();
  app.register(async (instance) => instancesRoutes(instance, provider));
  return app;
}
