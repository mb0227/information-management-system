import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teachers/user/:userId
export async function GET(req, { params }) {
  const { userId } = await params;
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: Number(userId) }
    });
    return NextResponse.json({ teacher });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch teacher' }, { status: 500 });
  }
}