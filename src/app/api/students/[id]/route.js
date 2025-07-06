import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_, { params }) {
  const { id } = await params;
  try {
    const student = await prisma.student.findUnique({
      where: { id: Number(id) },
      include: { user: { select: { email: true } } }
    });
    if (!student) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ student });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch student' }, { status: 500 });
  }
}

// Update Student and their User email/contact/name/status
export async function PUT(request, { params }) {
  const { id } = await params;
  const { name, contactInfo, enrollmentStatus, email } = await request.json();
  try {
    const student = await prisma.student.update({
      where: { id: Number(id) },
      data: { name, contactInfo, enrollmentStatus,
        user: { update: { email } },
      },
      include: { user: true }
    });
    return NextResponse.json({ student });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
  }
}

// Delete Student (and their user)
export async function DELETE(_, { params }) {
  const { id } = await params;
  try {
    const student = await prisma.student.findUnique({ where: { id: Number(id) } });
    if (!student) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await prisma.user.delete({ where: { id: student.userId } }); // Cascade deletes student
    return NextResponse.json({ success: true });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}