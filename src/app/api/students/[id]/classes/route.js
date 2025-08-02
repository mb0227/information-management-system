import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/students/[id]/classes
export async function GET(req, { params }) {
  const { id } = await params;
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: Number(id) },
    include: { class: true }
  });
  const classes = enrollments.map(e => e.class);
  return NextResponse.json({ classes });
}