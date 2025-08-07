'use client';

import { useEffect, useState } from 'react';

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

export default function ManageGradesPage() {
  // Your existing state...
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({});
  const [saving, setSaving] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    async function loadClasses() {
      setLoading(true);
      setError('');
      try {
        const resMe = await fetch('/api/auth/me');
        const me = await resMe.json();
        if (!me?.user?.id) throw new Error('Not authenticated.');
        const resTeacher = await fetch(`/api/teachers/user/${me.user.id}`);
        const teacherData = await resTeacher.json();
        if (!teacherData?.teacher?.id) throw new Error('Teacher profile not found.');
        const resClasses = await fetch(`/api/teachers/${teacherData.teacher.id}/classes`);
        const classData = await resClasses.json();
        setClasses(classData.classes || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    loadClasses();
  }, []);

  // Fetch students and grades for selected class
  useEffect(() => {
    if (!selectedClassId) {
      setStudents([]);
      setGrades({});
      return;
    }
    setLoading(true);
    setError('');
    fetch(`/api/teachers/classes/${selectedClassId}/grades`)
      .then(r => r.json())
      .then(data => {
        setStudents(data.grades || []);
        // Make editable grades map for input fields
        const gradesMap = {};
        (data.grades || []).forEach(g => {
          gradesMap[g.studentId] = g.grade ?? '';
        });
        setGrades(gradesMap);
      })
      .catch(() => setError('Failed to load students or grades.'))
      .finally(() => setLoading(false));
  }, [selectedClassId]);

  // Handle grade change in UI
  function handleGradeChange(studentId, value) {
    setGrades(prev => ({ ...prev, [studentId]: value }));
  }


  // Handle grade selection change
  function handleGradeChange(studentId, value) {
    setGrades(prev => ({ ...prev, [studentId]: value }));
  }

  async function saveGrade(studentId) {
    setSaving(prev => ({ ...prev, [studentId]: true }));
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`/api/teachers/classes/${selectedClassId}/grades`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, value: grades[studentId] })
      });

      if (!res.ok) throw new Error('Failed to update grade.');

      setStudents(prevStudents =>
        prevStudents.map(s =>
          s.studentId === studentId
            ? { ...s, gradedAt: new Date().toISOString() }
            : s
        )
      );

      setSuccessMsg('Grade updated!');
      setTimeout(() => setSuccessMsg(''), 1800);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(prev => ({ ...prev, [studentId]: false }));
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!classes.length) return <div className="text-gray-500">You have no classes assigned.</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Manage Course Grades</h1>
      <div className="flex gap-4 items-center mb-4">
        <label htmlFor="class-select" className="font-medium text-gray-700">Class:</label>
        <select
          id="class-select"
          className="input input-bordered"
          value={selectedClassId}
          onChange={e => setSelectedClassId(e.target.value)}
        >
          <option value="">-- Select a class --</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.room})
            </option>
          ))}
        </select>
      </div>

      {successMsg && (
        <div className="mb-4 p-3 rounded bg-green-50 text-green-700 font-medium w-full text-center shadow-sm border border-green-200">
          {successMsg}
        </div>
      )}

      {selectedClassId && (
        <table className="min-w-full bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-3 text-left">Student</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Grade (Letter - Point)</th>
              <th className="p-3 text-left">Last Updated</th>
              <th className="p-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-gray-400 p-4 text-center">No students enrolled in this class.</td>
              </tr>
            ) : (
              students.map(s => (
                <tr key={s.studentId} className="border-b">
                  <td className="p-3">{s.name}</td>
                  <td className="p-3">{s.email}</td>
                  <td className="p-3">
                    <select
                      className="w-32 bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      value={grades[s.studentId] ?? ''}
                      onChange={e => handleGradeChange(s.studentId, e.target.value)}
                    >
                      <option value="">Select Grade</option>
                      {Object.entries(gradePoints).map(([grade, point]) => (
                        <option key={grade} value={grade}>
                          {grade} ({point.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3 text-xs text-gray-600">
                    {s.gradedAt ? new Date(s.gradedAt).toLocaleString() : '-'}
                  </td>
                  <td className="p-3">
                    <button
                      className={`bg-indigo-600 text-white px-3 py-1 rounded text-sm transition hover:bg-indigo-700 ${saving[s.studentId] ? 'opacity-60 cursor-not-allowed' : ''}`}
                      onClick={() => saveGrade(s.studentId)}
                      disabled={saving[s.studentId]}
                    >
                      {saving[s.studentId] ? 'Saving...' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
