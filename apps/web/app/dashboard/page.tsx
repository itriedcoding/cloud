import Link from 'next/link';

async function fetchInstances() {
  const base = process.env.API_BASE_URL || 'http://localhost:7000';
  const res = await fetch(`${base}/instances`, { cache: 'no-store' });
  if (!res.ok) return [] as any[];
  return res.json();
}

export default async function DashboardPage() {
  const instances = await fetchInstances();
  return (
    <main className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Instances</h1>
        <Link href="/instances/new" className="px-3 py-1.5 bg-blue-600 text-white rounded">New Instance</Link>
      </div>
      <div className="grid gap-4">
        {instances.map((vm: any) => (
          <div key={vm.id} className="rounded border p-4 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{vm.id}</div>
                <div className="text-sm text-gray-500">{vm.image} • {vm.cpu} vCPU • {vm.memoryMb} MB • {vm.diskGb} GB • {vm.region}</div>
              </div>
              <div className="text-sm">
                <span className="px-2 py-0.5 rounded bg-gray-100">{vm.status}</span>
              </div>
            </div>
            <div className="mt-3 flex gap-3">
              <Link href={`/instances/${vm.id}`} className="text-blue-600 underline">Open</Link>
              <form action={`/api/instances/${vm.id}/delete`} method="post">
                <button className="text-red-600 underline">Delete</button>
              </form>
            </div>
          </div>
        ))}
        {instances.length === 0 && <div className="text-gray-500">No instances yet.</div>}
      </div>
    </main>
  );
}
