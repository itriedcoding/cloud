import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import pino from 'pino';
import net from 'node:net';
import { verifyConsoleToken } from '@shared/consoleToken';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
const app = Fastify({ logger });
await app.register(websocket);

// In a real system, validate the token and map to backend console target
app.get('/ws/:id', { websocket: true }, (connection, req) => {
  const { id } = req.params as any;
  const token = (req.query as any).token as string | undefined;
  const secret = process.env.CONSOLE_TOKEN_SECRET || 'console-dev-secret';
  const verified = token ? verifyConsoleToken(token, secret) : null;
  if (!verified || verified.vmId !== id) {
    connection.socket.close(1008, 'Invalid token');
    return;
  }

  // Route to host/port encoded in token (from orchestrator target)
  const targetHost = verified.host || '127.0.0.1';
  const targetPort = Number(verified.port) || 5900;

  const tcp = net.createConnection({ host: targetHost, port: targetPort });

  tcp.on('data', (chunk) => {
    connection.socket.send(chunk);
  });
  tcp.on('error', (err) => {
    connection.socket.close(1011, 'Upstream error');
  });
  tcp.on('end', () => connection.socket.close());

  connection.socket.on('message', (message) => {
    if (Buffer.isBuffer(message)) tcp.write(message);
    else tcp.write(Buffer.from(message as any));
  });
  connection.socket.on('close', () => tcp.end());
});

const port = Number(process.env.PORT || 7002);
app.listen({ port, host: '0.0.0.0' }).then(() => {
  logger.info({ port }, 'Console Proxy listening');
});
