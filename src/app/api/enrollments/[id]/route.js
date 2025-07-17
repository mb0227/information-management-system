import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// DELETE: Unenroll a student from a class by enrollment id
export async function DELETE(req, { params }) {
  const { id } = await params;
  try {
    await prisma.enrollment.delete({
      where: { id: Number(id) }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to unenroll' }, { status: 500 });
  }
}