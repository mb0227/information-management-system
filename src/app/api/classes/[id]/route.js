import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_, { params }) {
  const { id } = await params;
  try {
    const classObj = await prisma.class.findUnique({
      where: { id: Number(id) },
      include: { teacher: { include: { user: true } }, schedule: true }
    });
    if (!classObj) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ class: classObj });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch class' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const { name, teacherId, room, scheduleId } = await request.json();
  try {
    const classObj = await prisma.class.update({
      where: { id: Number(id) },
      data: { name, teacherId: Number(teacherId), room, scheduleId: Number(scheduleId) },
    });
    return NextResponse.json({ class: classObj });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update class' }, { status: 500 });
  }
}

export async function DELETE(_, { params }) {
  const { id } = await params;
  try {
    await prisma.class.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete class' }, { status: 500 });
  }
}