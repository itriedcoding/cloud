import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import fastifyJwt from '@fastify/jwt';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { mintConsoleToken } from '@shared/consoleToken';
import { fetch } from 'cross-fetch';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

const app = Fastify({ logger });

await app.register(cors, { origin: true });
await app.register(websocket);
await app.register(fastifyJwt, { secret: process.env.JWT_SECRET || 'dev-secret' });

app.post('/auth/login', async (request, reply) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
  const body = schema.parse(request.body);
  // TODO: replace with real identity provider
  const token = await app.jwt.sign({ sub: body.email, roles: ['user'] }, { expiresIn: '1h' });
  return { token };
});

app.addHook('onRequest', async (request, reply) => {
  if (request.routerPath?.startsWith('/auth')) return;
  // For now, only verify if Authorization is present (dev-friendly)
  if (!request.headers.authorization) return;
  try {
    await request.jwtVerify();
  } catch (err) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }
});

app.get('/instances', async (request, reply) => {
  const orchestratorUrl = process.env.ORCH_URL || 'http://localhost:7001';
  const res = await fetch(`${orchestratorUrl}/instances`, { headers: { authorization: request.headers.authorization || '' } });
  const data = await res.json();
  return data;
});

app.post('/instances', async (request, reply) => {
  const schema = z.object({
    image: z.string(),
    cpu: z.number().int().positive(),
    memoryMb: z.number().int().positive(),
    diskGb: z.number().int().positive(),
    region: z.string(),
  });
  const body = schema.parse(request.body);
  const orchestratorUrl = process.env.ORCH_URL || 'http://localhost:7001';
  const res = await fetch(`${orchestratorUrl}/instances`, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', authorization: request.headers.authorization || '' } });
  const data = await res.json();
  return data;
});

app.delete('/instances/:id', async (request, reply) => {
  const orchestratorUrl = process.env.ORCH_URL || 'http://localhost:7001';
  const id = (request.params as any).id;
  const res = await fetch(`${orchestratorUrl}/instances/${id}`, { method: 'DELETE', headers: { authorization: request.headers.authorization || '' } });
  reply.code(res.status);
  return res.status === 204 ? {} : await res.json();
});

app.get('/images', async (request) => {
  const orchestratorUrl = process.env.ORCH_URL || 'http://localhost:7001';
  const res = await fetch(`${orchestratorUrl}/images`, { headers: { authorization: request.headers.authorization || '' } });
  return res.json();
});

app.get('/regions', async (request) => {
  const orchestratorUrl = process.env.ORCH_URL || 'http://localhost:7001';
  const res = await fetch(`${orchestratorUrl}/regions`, { headers: { authorization: request.headers.authorization || '' } });
  return res.json();
});

app.get('/console/:id', async (request, reply) => {
  const orchestratorUrl = process.env.ORCH_URL || 'http://localhost:7001';
  const id = (request.params as any).id;
  const targetRes = await fetch(`${orchestratorUrl}/instances/${id}/console`, { headers: { authorization: request.headers.authorization || '' } });
  if (targetRes.status !== 200) return reply.code(targetRes.status).send(await targetRes.json());
  const target = await targetRes.json();
  const wsProxy = process.env.CONSOLE_PROXY_URL || 'ws://localhost:7002';
  const secret = process.env.CONSOLE_TOKEN_SECRET || 'console-dev-secret';
  const token = mintConsoleToken(id, target.host, Number(target.port), secret, 300);
  return { url: `${wsProxy}/ws/${id}?token=${token}` };
});

const port = Number(process.env.PORT || 7000);
app.listen({ port, host: '0.0.0.0' }).then(() => {
  logger.info({ port }, 'API Gateway listening');
});
