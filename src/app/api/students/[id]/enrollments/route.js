import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all enrollments for a student, with class & schedule info
export async function GET(req, { params }) {
  const { id } = await params;
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: Number(id) },
      include: {
        class: {
          include: {
            schedules: true,
            teacher: { include: { user: true } }
          }
        }
      }
    });
    return NextResponse.json({ enrollments });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch enrollments' }, { status: 500 });
  }
}