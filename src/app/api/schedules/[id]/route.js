import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/schedules/:id
export async function GET(_, { params }) {
  const { id } = await params;
  try {
    const schedule = await prisma.schedule.findUnique({ where: { id: Number(id) } });
    if (!schedule) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ schedule });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 });
  }
}

// PUT /api/schedules/:id
export async function PUT(request, { params }) {
  const { id } = await params;
  const { term, weekday, startTime, endTime } = await request.json();
  try {
    const schedule = await prisma.schedule.update({
      where: { id: Number(id) },
      data: { term, weekday, startTime, endTime },
    });
    return NextResponse.json({ schedule });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 });
  }
}

// DELETE /api/schedules/:id
export async function DELETE(_, { params }) {
  const { id } = await params;
  try {
    await prisma.schedule.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete schedule' }, { status: 500 });
  }
}