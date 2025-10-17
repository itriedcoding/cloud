import { VmInstance, CreateInstanceRequest } from '@shared';
import { ComputeProvider, ConsoleTarget } from './types';

export class MockProvider implements ComputeProvider {
  private instances = new Map<string, VmInstance>();

  async listInstances(): Promise<VmInstance[]> {
    return Array.from(this.instances.values());
  }

  async createInstance(req: CreateInstanceRequest): Promise<VmInstance> {
    const id = `vm_${Math.random().toString(36).slice(2, 10)}`;
    const now = new Date().toISOString();
    const record: VmInstance = { id, status: 'provisioning', createdAt: now, ...req } as VmInstance;
    this.instances.set(id, record);
    setTimeout(() => {
      const existing = this.instances.get(id);
      if (!existing) return;
      existing.status = 'running';
      // Assign a fake console target for demo
      existing.console = { type: 'vnc', host: 'localhost', port: 5900 + Math.floor(Math.random() * 100), id };
      this.instances.set(id, existing);
    }, 1000);
    return record;
  }

  async deleteInstance(id: string): Promise<void> {
    this.instances.delete(id);
  }

  async getConsoleTarget(id: string): Promise<ConsoleTarget | null> {
    const vm = this.instances.get(id);
    if (!vm || !vm.console) return null;
    return vm.console;
  }
}
