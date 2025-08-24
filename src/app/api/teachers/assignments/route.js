import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teachers/assignments?classId={id}
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const classId = searchParams.get('classId');
  if (!classId) return NextResponse.json({ error: 'classId is required' }, { status: 400 });
  const assignments = await prisma.assignment.findMany({
    where: { classId: Number(classId) },
    orderBy: { dueDate: 'desc' }
  });
  return NextResponse.json({ assignments });
}

// POST /api/teachers/assignments
export async function POST(req) {
  const body = await req.json();
  const { classId, title, description, dueDate, resourceUrl } = body;
  if (!classId || !title || !description || !dueDate) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  const assignment = await prisma.assignment.create({
    data: {
      classId: Number(classId),
      title,
      description,
      dueDate: new Date(dueDate),
      resourceUrl: resourceUrl || null
    }
  });
  return NextResponse.json({ assignment });
}