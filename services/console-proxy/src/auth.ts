import crypto from 'node:crypto';

const SECRET = process.env.CONSOLE_TOKEN_SECRET || 'console-dev-secret';

export function mintConsoleToken(vmId: string, host: string, port: number, expiresInSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const payload = `${vmId}.${host}.${port}.${exp}`;
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyConsoleToken(token: string): { vmId: string; host: string; port: number } | null {
  const parts = token.split('.');
  if (parts.length !== 5) return null;
  const [vmId, host, portStr, expStr, sig] = [parts[0], parts[1], parts[2], parts[3], parts[4]] as const;
  const payload = `${vmId}.${host}.${portStr}.${expStr}`;
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const exp = parseInt(expStr, 10);
  if (Math.floor(Date.now() / 1000) > exp) return null;
  return { vmId, host, port: Number(portStr) };
}
