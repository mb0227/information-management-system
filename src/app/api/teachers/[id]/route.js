import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teachers/:id
export async function GET(_, { params }) {
  const { id } = await params;
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id: Number(id) },
      include: { user: { select: { email: true } } }
    });
    if (!teacher) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ teacher });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch teacher' }, { status: 500 });
  }
}

// PUT /api/teachers/:id
export async function PUT(request, { params }) {
  const { id } = await params;
  const { name, contactInfo, email } = await request.json();
  try {
    const teacher = await prisma.teacher.update({
      where: { id: Number(id) },
      data: { name, contactInfo,
        user: { update: { email } }
      },
      include: { user: true }
    });
    return NextResponse.json({ teacher });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update teacher' }, { status: 500 });
  }
}

// Delete Teacher (and their user)
export async function DELETE(_, { params }) {
  const { id } = await params;
  try {
    const teacher = await prisma.teacher.findUnique({ where: { id: Number(id) } });
    if (!teacher) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await prisma.user.delete({ where: { id: teacher.userId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: 'Failed to delete teacher' }, { status: 500 });
  }
}