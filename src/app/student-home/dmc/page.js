'use client';

import { useEffect, useState } from 'react';

export default function StudentGradesPage() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(null);
  const [error, setError] = useState('');

  const gradePoints = {
    'A+': 4.00,
    'A': 4.00,
    'A-': 3.67,
    'B+': 3.33,
    'B': 3.00,
    'B-': 2.67,
    'C+': 2.33,
    'C': 2.00,
    'C-': 1.67,
    'D+': 1.33,
    'D': 1.00,
    'F': 0.00
  };

  useEffect(() => {
    async function fetchGrades() {
      setLoading(true);
      setError('');
      try {
        const resUser = await fetch('/api/auth/me');
        const userData = await resUser.json();
        if (!userData?.user?.id) throw new Error('Not authenticated.');

        const resStudent = await fetch(`/api/students/user/${userData.user.id}`);
        const studentData = await resStudent.json();
        if (!studentData?.student?.id) throw new Error('Student profile not found.');
        setStudentId(studentData.student.id);

        const resGrades = await fetch(`/api/students/${studentData.student.id}/grades`);
        const data = await resGrades.json();
        setGrades(data.grades || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchGrades();
  }, []);

  // Calculate GPA
  function calculateGPA() {
    const validGrades = grades
      .filter(g => g.value && gradePoints[g.value] !== undefined)
      .map(g => gradePoints[g.value]);

    if (validGrades.length === 0) return null;

    const totalPoints = validGrades.reduce((sum, point) => sum + point, 0);
    return (totalPoints / validGrades.length).toFixed(2);
  }

  if (loading) return <div>Loading your grades...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  const gpa = calculateGPA();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Course Grades</h1>
      {grades.length === 0 ? (
        <div className="text-gray-500">No grades available yet.</div>
      ) : (
        <>
          <table className="min-w-full max-h-[650px] overflow-y-auto bg-white rounded-xl shadow">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-3 text-left">Course</th>
                <th className="p-3 text-left">Teacher</th>
                <th className="p-3 text-left">Grade</th>
                <th className="p-3 text-left">Graded At</th>
              </tr>
            </thead>
            <tbody>
              {grades.map(g => (
                <tr key={g.classId} className="border-b">
                  <td className="p-3">{g.className}</td>
                  <td className="p-3">{g.teacherName}</td>
                  <td className="p-3">
                    {g.value ? `${g.value} (${gradePoints[g.value]?.toFixed(2) ?? 'N/A'})` : <span className="text-gray-400">Not graded</span>}
                  </td>
                  <td className="p-3">{g.gradedAt ? new Date(g.gradedAt).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* GPA Display */}
          {gpa !== null && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 text-blue-700 rounded text-center font-semibold shadow">
              Your Current CGPA: {gpa}
            </div>
          )}
        </>
      )}
    </div>
  );
}
