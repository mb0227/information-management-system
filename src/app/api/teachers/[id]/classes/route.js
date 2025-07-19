import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req, { params }) {
  const { id } = await params;
  try {
    const classes = await prisma.class.findMany({
      where: { teacherId: Number(id) },
      include: { schedule: true }
    });
    return NextResponse.json({ classes });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch classes' }, { status: 500 });
  }
}