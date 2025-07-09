import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

// GET: List all parents
export async function GET() {
  try {
    const parents = await prisma.parent.findMany({
      include: { user: { select: { id: true, email: true, role: true } } }
    });
    return NextResponse.json({ parents });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch parents' }, { status: 500 });
  }
}

// POST: Add new parent + user
export async function POST(request) {
  try {
    const { name, contactInfo, email, password } = await request.json();
    if (!name || !contactInfo || !email || !password) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }
    const hashed = await hashPassword(password);

    const user = await prisma.user.create({
      data: { email, password: hashed, role: 'Parent' }
    });

    const parent = await prisma.parent.create({
      data: { name, contactInfo, userId: user.id }
    });

    return NextResponse.json({ parent, user });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create parent' }, { status: 500 });
  }
}