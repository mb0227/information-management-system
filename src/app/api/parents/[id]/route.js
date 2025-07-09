import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET one parent
export async function GET(_, { params }) {
  const { id } = await params;
  try {
    const parent = await prisma.parent.findUnique({
      where: { id: Number(id) },
      include: { user: { select: { email: true } }, students: true }
    });
    if (!parent) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ parent });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch parent' }, { status: 500 });
  }
}

// PUT: update parent (optionally add more fields)
export async function PUT(request, { params }) {
  const { id } = await params;
  const { name, contactInfo, email } = await request.json();
  try {
    const parent = await prisma.parent.update({
      where: { id: Number(id) },
      data: {
        name,
        contactInfo,
        user: { update: { email } }
      },
      include: { user: true }
    });
    return NextResponse.json({ parent });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update parent' }, { status: 500 });
  }
}

// DELETE: delete parent (and user)
export async function DELETE(_, { params }) {
  const { id } = await params;
  try {
    const parent = await prisma.parent.findUnique({ where: { id: Number(id) } });
    if (!parent) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await prisma.user.delete({ where: { id: parent.userId } }); // Cascade deletes parent
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete parent' }, { status: 500 });
  }
}