import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function gradeToNumber(grade) {
  if (!grade) return null;
  const map = {
    "A+": 4.0,
    "A": 4.0,
    "A-": 3.67,
    "B+": 3.33,
    "B": 3.0,
    "B-": 2.67,
    "C+": 2.33,
    "C": 2.0,
    "C-": 1.67,
    "D+": 1.33,
    "D": 1.0,
    "F": 0.0,
  };
  return map[grade.trim().toUpperCase()] ?? null;
}

export async function GET(req) {
  const url = new URL(req.url);
  const classId = url.searchParams.get('classId');

  const classes = await prisma.class.findMany({
    where: classId ? { id: Number(classId) } : {},
    include: {
      teacher: { include: { user: true } },
      enrollments: {
        include: {
          student: {
            include: {
              user: true,
              grades: { include: { class: true } },
              attendance: true,
              submissions: { include: { assignment: true } },
            },
          },
        },
      },
      assignments: {
        include: {
          submissions: { include: { student: true } },
        },
      },
      grades: true,
      attendance: true,
    },
  });

  let allStudents = [];
  let attendanceRecords = [];
  let gradeValues = [];
  let assignmentStats = [];
  let studentsAtRisk = [];

  classes.forEach((cls) => {
    cls.enrollments.forEach((enr) => {
      const student = enr.student;
      allStudents.push(student);

      // Attendance
      const present = student.attendance.filter(
        (a) => a.classId === cls.id && a.status === "Present"
      ).length;
      const total = student.attendance.filter((a) => a.classId === cls.id).length;
      const attendanceRate = total ? present / total : null;
      attendanceRecords.push({ student, class: cls, present, total, attendanceRate });

      // Grades
      const grade = student.grades.find((g) => g.classId === cls.id);
      if (grade) {
        gradeValues.push({
          student,
          class: cls,
          value: gradeToNumber(grade.value),
          raw: grade.value,
        });
      }

      // Assignments: fix submission logic (unique assignments submitted)
      const studentSubmissions = student.submissions.filter(
        (s) => s.assignment.classId === cls.id
      );
      const allAssignments = cls.assignments.length;

      // Unique assignments submitted by this student (Set of assignmentId)
      const submittedAssignments = new Set(
        studentSubmissions.map((s) => s.assignmentId)
      );
      const submitted = submittedAssignments.size;

      // Late: for each assignment, check if their earliest submission was after due date
      let late = 0;
      for (const assignmentId of submittedAssignments) {
        // Find earliest submission for this assignment
        const submissions = studentSubmissions
          .filter((s) => s.assignmentId === assignmentId)
          .sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));
        const firstSubmission = submissions[0];
        const assignment = cls.assignments.find((a) => a.id === assignmentId);
        if (assignment && firstSubmission && new Date(firstSubmission.submittedAt) > new Date(assignment.dueDate)) {
          late++;
        }
      }

      assignmentStats.push({
        student,
        class: cls,
        allAssignments,
        submitted,
        late,
        onTime: submitted - late,
      });

      // Students at Risk
      if (
        (attendanceRate !== null && attendanceRate < 0.75) ||
        (grade && gradeToNumber(grade.value) !== null && gradeToNumber(grade.value) < 2)
      ) {
        studentsAtRisk.push({
          student,
          class: cls,
          attendanceRate,
          grade: grade?.value,
        });
      }
    });
  });

  // Stats
  const avgAttendance = attendanceRecords.length
    ? attendanceRecords.reduce((acc, r) => acc + (r.attendanceRate || 0), 0) / attendanceRecords.length
    : null;

  const avgGradeNum = gradeValues.length
    ? gradeValues.reduce((acc, g) => acc + (g.value || 0), 0) / gradeValues.length
    : null;

  const bestClass = gradeValues.length
    ? classes.reduce((best, cls) => {
        const clsGrades = gradeValues.filter((g) => g.class.id === cls.id);
        const avg =
          clsGrades.length > 0
            ? clsGrades.reduce((acc, g) => acc + (g.value || 0), 0) / clsGrades.length
            : 0;
        return !best || avg > best.avg ? { cls, avg } : best;
      }, null)
    : null;

  const worstClass = gradeValues.length
    ? classes.reduce((worst, cls) => {
        const clsGrades = gradeValues.filter((g) => g.class.id === cls.id);
        const avg =
          clsGrades.length > 0
            ? clsGrades.reduce((acc, g) => acc + (g.value || 0), 0) / clsGrades.length
            : 0;
        return !worst || avg < worst.avg ? { cls, avg } : worst;
      }, null)
    : null;

  const topStudents = gradeValues
    .filter((g) => g.value !== null)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((g) => ({
      name: g.student.name,
      class: g.class.name,
      grade: g.raw,
    }));

  const perfectAttendance = attendanceRecords
    .filter((r) => r.total > 0 && r.present === r.total)
    .map((r) => ({
      name: r.student.name,
      class: r.class.name,
    }));

  const avgSubmissionRate = assignmentStats.length
    ? assignmentStats.reduce(
        (acc, s) => acc + (s.allAssignments ? s.submitted / s.allAssignments : 1),
        0
      ) / assignmentStats.length
    : null;

  return NextResponse.json({
    summary: {
      totalStudents: allStudents.length,
      totalTeachers: new Set(classes.map((c) => c.teacher.id)).size,
      totalClasses: classes.length,
      avgAttendance: avgAttendance !== null ? (avgAttendance * 100).toFixed(1) : "N/A",
      avgGrade: avgGradeNum !== null ? avgGradeNum.toFixed(2) : "N/A",
      avgSubmissionRate:
        avgSubmissionRate !== null ? (avgSubmissionRate * 100).toFixed(1) : "N/A",
      bestClass: bestClass
        ? { name: bestClass.cls.name, avg: bestClass.avg.toFixed(2) }
        : null,
      worstClass: worstClass
        ? { name: worstClass.cls.name, avg: worstClass.avg.toFixed(2) }
        : null,
      topStudents,
      perfectAttendance,
      studentsAtRisk,
      generatedAt: new Date(),
    },
    classes,
  });
}