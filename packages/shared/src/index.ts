export type VmInstance = {
  id: string;
  image: string;
  cpu: number;
  memoryMb: number;
  diskGb: number;
  region: string;
  status: 'provisioning' | 'running' | 'stopped' | 'error';
  console?: { type: 'vnc' | 'spice' | 'serial'; host: string; port: number; id: string };
  createdAt: string;
};

export type CreateInstanceRequest = {
  image: string;
  cpu: number;
  memoryMb: number;
  diskGb: number;
  region: string;
};

export { mintConsoleToken, verifyConsoleToken } from './consoleToken';
