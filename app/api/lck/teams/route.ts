import { NextResponse } from 'next/server';
import { getTeams } from '@/lib/data';

export async function GET() {
  try {
    const data = await getTeams();
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
