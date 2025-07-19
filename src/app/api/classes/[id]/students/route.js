import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: students enrolled in class (with user info)
export async function GET(req, { params }) {
  const { id } = await params;
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { classId: Number(id) },
      include: {
        student: {
          include: { user: true }
        }
      }
    });
    // Return just the students array for easier frontend usage
    const students = enrollments.map(e => e.student);
    return NextResponse.json({ students });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}