import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    const decoded = await verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid/expired token' }, { status: 401 });
    }

    // Find the parent record for this user
    const parent = await prisma.parent.findUnique({
      where: { userId: decoded.userId },
      include: {
        students: {
          include: {
            grades: {
              include: {
                class: {
                  select: { id: true, name: true }
                }
              }
            }
          }
        }
      }
    });

    if (!parent) {
      return NextResponse.json({ error: 'Parent not found' }, { status: 404 });
    }

    const children = parent.students.map(student => ({
      id: student.id,
      name: student.name,
      grades: student.grades.map(g => ({
        classId: g.classId,
        className: g.class.name,
        value: g.value,
        gradedAt: g.gradedAt
      }))
    }));

    return NextResponse.json({ children });
  } catch (error) {
    console.error('Parent/grades error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}