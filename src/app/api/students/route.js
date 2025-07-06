import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

// GET /api/students — list all students
export async function GET() {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: { select: { id: true, email: true, role: true } }
      }
    });
    return NextResponse.json({ students });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

// POST /api/students — create new student+user
export async function POST(request) {
  try {
    const { name, contactInfo, enrollmentStatus, email, password } = await request.json();

    if (!name || !contactInfo || !enrollmentStatus || !email || !password) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    const hashed = await hashPassword(password);

    const user = await prisma.user.create({
      data: { email, password: hashed, role: 'Student' }
    });

    const student = await prisma.student.create({
      data: { name, contactInfo, enrollmentStatus, userId: user.id }
    });

    return NextResponse.json({ student, user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 });
  }
}