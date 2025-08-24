'use client';

import { useEffect, useState } from 'react';

export default function StudentSchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchSchedules() {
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

  // Filtering logic
  const filteredSchedules = schedules.filter((s) => {
    const term = s.term?.toLowerCase() || '';
    const course = s.className?.toLowerCase() || '';
    const teacher = s.teacherName?.toLowerCase() || '';
    const room = s.room?.toLowerCase() || '';
    const weekday = s.weekday?.toLowerCase() || '';

    return (
      term.includes(search.toLowerCase()) ||
      course.includes(search.toLowerCase()) ||
      teacher.includes(search.toLowerCase()) ||
      room.includes(search.toLowerCase()) ||
      weekday.includes(search.toLowerCase())
    );
  });

  if (loading) return <div className="text-gray-600">Loading your schedule...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Class Schedule</h1>

      {/* Search bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by course, teacher, weekday, room..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-1/2 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filteredSchedules.length === 0 ? (
        <div className="text-gray-500 bg-gray-100 p-4 rounded-lg text-center">
          {search ? 'No results found.' : 'No class schedule available yet.'}
        </div>
      ) : (
        <div className="overflow-y-auto max-h-[600px] rounded-lg shadow">
          <table className="min-w-full bg-white">
            <thead className="sticky top-0 bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">Course</th>
                <th className="p-3 text-left">Room</th>
                <th className="p-3 text-left">Teacher</th>
                <th className="p-3 text-left">Term</th>
                <th className="p-3 text-left">Weekday</th>
                <th className="p-3 text-left">Start</th>
                <th className="p-3 text-left">End</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.map((s, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50 transition">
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
        </div>
      )}
    </div>
  );
}
