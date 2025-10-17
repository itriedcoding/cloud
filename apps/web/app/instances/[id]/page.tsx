"use client";
import { useEffect, useState } from 'react';
import VmConsole from './Console';

export default function InstancePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [consoleUrl, setConsoleUrl] = useState<string | null>(null);
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || 'http://localhost:7000';

  useEffect(() => {
    fetch(`${base}/console/${id}`).then(async (r) => {
      const data = await r.json();
      setConsoleUrl(data.url);
    });
  }, [id]);

  return (
    <main className="p-8 space-y-4">
      <h1 className="text-2xl font-semibold">Instance {id}</h1>
      {consoleUrl ? <VmConsole url={consoleUrl} /> : <div className="text-gray-500">Connecting console…</div>}
    </main>
  );
}
