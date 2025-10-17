import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ComputeProvider } from '../providers/types';

export async function instancesRoutes(app: FastifyInstance, provider: ComputeProvider) {
  app.get('/instances', async () => {
    return provider.listInstances();
  });

  app.post('/instances', async (request, reply) => {
    const schema = z.object({ image: z.string(), cpu: z.number().int().positive(), memoryMb: z.number().int().positive(), diskGb: z.number().int().positive(), region: z.string() });
    const body = schema.parse(request.body);
    const vm = await provider.createInstance(body);
    reply.code(201);
    return vm;
  });

  app.delete('/instances/:id', async (request, reply) => {
    const id = (request.params as any).id;
    await provider.deleteInstance(id);
    reply.code(204).send();
  });

  app.get('/instances/:id/console', async (request, reply) => {
    const id = (request.params as any).id;
    const target = await provider.getConsoleTarget(id);
    if (!target) return reply.code(404).send({ error: 'Console not available' });
    return target;
  });

  app.get('/images', async () => {
    return [
      { id: 'ubuntu-22.04', name: 'Ubuntu 22.04 LTS' },
      { id: 'debian-12', name: 'Debian 12' },
      { id: 'alma-9', name: 'AlmaLinux 9' },
    ];
  });

  app.get('/regions', async () => {
    return [
      { id: 'us-east', name: 'US East' },
      { id: 'eu-west', name: 'EU West' },
      { id: 'ap-south', name: 'AP South' },
    ];
  });
}
