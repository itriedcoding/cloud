import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = params.id;
  const base = process.env.API_BASE_URL || 'http://localhost:7000';
  const res = await fetch(`${base}/instances/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
  return NextResponse.redirect(new URL('/dashboard', req.url));
}
