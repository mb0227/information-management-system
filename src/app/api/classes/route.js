import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all classes, with teacher and schedule info
export async function GET() {
  try {
    const classes = await prisma.class.findMany({
      include: {
        teacher: { include: { user: true } },
        schedule: true
      }
    });
    return NextResponse.json({ classes });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch classes' }, { status: 500 });
  }
}

// POST new class
export async function POST(request) {
  try {
    const { name, teacherId, room, scheduleId } = await request.json();
    if (!name || !teacherId || !room || !scheduleId) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }
    const newClass = await prisma.class.create({
      data: { name, teacherId: Number(teacherId), room, scheduleId: Number(scheduleId) }
    });
    return NextResponse.json({ class: newClass });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create class' }, { status: 500 });
  }
}