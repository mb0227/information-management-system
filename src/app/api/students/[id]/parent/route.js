import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PUT: Link parentId to student
export async function PUT(request, { params }) {
  const { id } = await params;
  const { parentId } = await request.json();
  try {
    const student = await prisma.student.update({
      where: { id: Number(id) },
      data: { parentId: parentId === null ? null : Number(parentId) },
      include: { parent: { include: { user: true } } }
    });
    return NextResponse.json({ student });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update parent link' }, { status: 500 });
  }
}