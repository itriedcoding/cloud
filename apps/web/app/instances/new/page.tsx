"use client";
import { useEffect, useState } from 'react';

export default function NewInstancePage() {
  const [images, setImages] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [form, setForm] = useState({ image: '', region: '', cpu: 2, memoryMb: 4096, diskGb: 40 });
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || 'http://localhost:7000';

  useEffect(() => {
    Promise.all([
      fetch(`${base}/images`).then((r) => r.json()),
      fetch(`${base}/regions`).then((r) => r.json()),
    ]).then(([imgs, regs]) => {
      setImages(imgs);
      setRegions(regs);
      setForm((f) => ({ ...f, image: imgs?.[0]?.id || '', region: regs?.[0]?.id || '' }));
    });
  }, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${base}/instances`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) {
      window.location.href = '/dashboard';
    }
  }

  return (
    <main className="p-8 max-w-xl">
      <h1 className="text-2xl font-semibold">Create Instance</h1>
      <form className="mt-6 space-y-4" onSubmit={onCreate}>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Image</label>
          <select className="border rounded px-3 py-2 w-full" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}>
            {images.map((img) => (
              <option key={img.id} value={img.id}>{img.name}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">vCPU</label>
            <input type="number" className="border rounded px-3 py-2 w-full" value={form.cpu} onChange={(e) => setForm({ ...form, cpu: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Memory (MB)</label>
            <input type="number" className="border rounded px-3 py-2 w-full" value={form.memoryMb} onChange={(e) => setForm({ ...form, memoryMb: Number(e.target.value) })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Disk (GB)</label>
            <input type="number" className="border rounded px-3 py-2 w-full" value={form.diskGb} onChange={(e) => setForm({ ...form, diskGb: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Region</label>
            <select className="border rounded px-3 py-2 w-full" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
      </form>
    </main>
  );
}
