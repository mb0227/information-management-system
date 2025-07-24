import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all classes + SCHEDULES for this teacher
export async function GET(req, { params }) {
  const { id } = params;
  try {
    const classes = await prisma.class.findMany({
      where: { teacherId: Number(id) },
      include: {
        schedules: true
      }
    });
    return NextResponse.json({ classes });
  } catch (error) {
    console.error('Error fetching schedule:', error);
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 });
  }
}