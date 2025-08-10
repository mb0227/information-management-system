import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teachers/classes/[classId]/students/[studentId]/progress
export async function GET(req, { params }) {
  const { classId, studentId } = await params;

  // Fetch student details
  const student = await prisma.student.findUnique({
    where: { id: Number(studentId) },
    include: { user: true }
  });

  // Fetch class and teacher details
  const classInfo = await prisma.class.findUnique({
    where: { id: Number(classId) },
    include: { teacher: { include: { user: true } } }
  });

  // Fetch grade for this class
  const grade = await prisma.grade.findUnique({
    where: { studentId_classId: { studentId: Number(studentId), classId: Number(classId) } }
  });

  // Attendance for this class
  const attendance = await prisma.attendance.findMany({
    where: { studentId: Number(studentId), classId: Number(classId) }
  });
  const totalSessions = attendance.length;
  const presentSessions = attendance.filter(a => a.status.toLowerCase() === 'present').length;
  const attendancePercent = totalSessions ? Math.round((presentSessions / totalSessions) * 100) : 0;

  // Assignments for this class
  const assignments = await prisma.assignment.findMany({
    where: { classId: Number(classId) },
    orderBy: { dueDate: 'asc' }
  });

  // Submissions for these assignments by this student
  const submissions = await prisma.submission.findMany({
    where: {
      assignmentId: { in: assignments.map(a => a.id) },
      studentId: Number(studentId)
    }
  });

  // Map assignmentId -> submission
  const submissionMap = {};
  submissions.forEach(s => {
    submissionMap[s.assignmentId] = s;
  });

  // Assignment statuses
  const assignmentStatuses = assignments.map(a => {
    const sub = submissionMap[a.id];
    return {
      id: a.id,
      title: a.title,
      dueDate: a.dueDate,
      resourceUrl: a.resourceUrl,
      submitted: !!sub,
      submittedAt: sub?.submittedAt || null,
      fileUrl: sub?.fileUrl || null,
      fileName: sub?.fileName || null
    };
  });

  return NextResponse.json({
    student: {
      id: student.id,
      name: student.name,
      email: student.user.email,
      enrollmentStatus: student.enrollmentStatus
    },
    class: {
      id: classInfo.id,
      name: classInfo.name,
      room: classInfo.room,
      teacher: classInfo.teacher?.name || classInfo.teacher?.user?.name || '',
      teacherEmail: classInfo.teacher?.user?.email || ''
    },
    grade: grade?.value || null,
    gradedAt: grade?.gradedAt || null,
    attendance: {
      total: totalSessions,
      present: presentSessions,
      percent: attendancePercent
    },
    assignments: assignmentStatuses
  });
}