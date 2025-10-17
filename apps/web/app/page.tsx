import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Cloud VM Platform</h1>
      <p className="mt-2 text-gray-600">Sign in to manage and launch VM instances.</p>
      <div className="mt-4">
        <Link className="text-blue-600 underline" href="/dashboard">Go to Dashboard</Link>
      </div>
    </main>
  );
}
