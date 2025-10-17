import { VmInstance, CreateInstanceRequest } from '@shared';

export type ConsoleTarget = {
  type: 'vnc' | 'spice' | 'serial';
  host: string;
  port: number;
  id: string;
};

export interface ComputeProvider {
  listInstances(): Promise<VmInstance[]>;
  createInstance(req: CreateInstanceRequest): Promise<VmInstance>;
  deleteInstance(id: string): Promise<void>;
  getConsoleTarget(id: string): Promise<ConsoleTarget | null>;
}
