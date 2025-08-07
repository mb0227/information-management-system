'use client';

import { useEffect, useState } from 'react';

export default function StudentSchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchSchedules() {
      setLoading(true);
      setError('');
      try {
        // Get logged-in user
        const resUser = await fetch('/api/auth/me');
        const userData = await resUser.json();
        if (!userData?.user?.id) throw new Error('Not authenticated.');

        // Get student profile
        const resStudent = await fetch(`/api/students/user/${userData.user.id}`);
        const studentData = await resStudent.json();
        if (!studentData?.student?.id) throw new Error('Student profile not found.');
        setStudentId(studentData.student.id);

        // Get all classes student is enrolled in (with their schedule)
        const resClasses = await fetch(`/api/students/${studentData.student.id}/classes/schedule`);
        const data = await resClasses.json();
        setSchedules(data.schedules || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchSchedules();
  }, []);

  if (loading) return <div>Loading your schedule...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Class Schedule</h1>
      {schedules.length === 0 ? (
        <div className="text-gray-500">No class schedule available yet.</div>
      ) : (
        <table className="min-w-full bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-3 text-left">Course</th>
              <th className="p-3 text-left">Room</th>
              <th className="p-3 text-left">Teacher</th>
              <th className="p-3 text-left">Term</th>
              <th className="p-3 text-left">Weekday</th>
              <th className="p-3 text-left">Start Time</th>
              <th className="p-3 text-left">End Time</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s, idx) => (
              <tr key={idx} className="border-b">
                <td className="p-3">{s.className}</td>
                <td className="p-3">{s.room}</td>
                <td className="p-3">{s.teacherName}</td>
                <td className="p-3">{s.term}</td>
                <td className="p-3">{s.weekday}</td>
                <td className="p-3">{s.startTime}</td>
                <td className="p-3">{s.endTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}