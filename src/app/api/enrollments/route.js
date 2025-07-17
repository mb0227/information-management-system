import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST: enroll a student in a class
export async function POST(req) {
  try {
    const { studentId, classId } = await req.json();
    if (!studentId || !classId) {
      return NextResponse.json({ error: 'studentId and classId required' }, { status: 400 });
    }

    // Prevent duplicate
    const existing = await prisma.enrollment.findFirst({
      where: { studentId: Number(studentId), classId: Number(classId) }
    });
    if (existing) {
      return NextResponse.json({ error: 'Already enrolled' }, { status: 409 });
    }

    const enrollment = await prisma.enrollment.create({
      data: { studentId: Number(studentId), classId: Number(classId) }
    });
    return NextResponse.json({ enrollment });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to enroll' }, { status: 500 });
  }
}