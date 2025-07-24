import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teacher/assignments/[id]
export async function GET(req, { params }) {
  const { id } = await params;
  const assignment = await prisma.assignment.findUnique({
    where: { id: Number(id) },
    include: {
      submissions: {
        include: {
          student: { include: { user: true } }
        }
      }
    }
  });
  if (!assignment) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ assignment });
}

// DELETE /api/teacher/assignments/[id]
export async function DELETE(req, { params }) {
  const { id } = await params;
  await prisma.assignment.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}