"use client";
import { useEffect, useRef } from 'react';

export default function VmConsole({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rfbRef = useRef<any>(null);

  useEffect(() => {
    let cancelled = false;
    async function connect() {
      const mod = await import('novnc/core/rfb.js');
      if (cancelled) return;
      const RFB = (mod as any).default || (mod as any).RFB || (mod as any);
      if (!containerRef.current) return;
      const rfb = new RFB(containerRef.current, url, { credentials: {} });
      rfb.viewOnly = false;
      rfb.scaleViewport = true;
      rfb.resizeSession = true;
      rfbRef.current = rfb;
    }
    connect();
    return () => {
      cancelled = true;
      try { rfbRef.current?.disconnect?.(); } catch {}
    };
  }, [url]);

  return (
    <div className="border rounded overflow-hidden">
      <div ref={containerRef} style={{ width: '100%', height: 480, background: '#000' }} />
    </div>
  );
}
