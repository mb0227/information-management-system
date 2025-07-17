import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/students/user/[userId]
export async function GET(req, { params }) {
  const { userId } = await params;
  try {
    const student = await prisma.student.findUnique({
      where: { userId: Number(userId) }
    });
    return NextResponse.json({ student });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch student' }, { status: 500 });
  }
}