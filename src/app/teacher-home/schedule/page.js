'use client';

import { useEffect, useState } from 'react';

export default function TeacherSchedulePage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchSchedule() {
      try {
        // 1. Get the logged-in user (from your /api/auth/me)
        const resUser = await fetch('/api/auth/me');
        const userData = await resUser.json();
        if (!resUser.ok || !userData?.user?.id) {
          setError('You are not authenticated.');
          setLoading(false);
          return;
        }
        if (userData.user.role.toLowerCase() !== 'teacher') {
          setError('Only teachers can view this page.');
          setLoading(false);
          return;
        }

        // 2. Get the teacher entity by userId
        const resTeacher = await fetch(`/api/teachers/user/${userData.user.id}`);
        const teacherData = await resTeacher.json();
        if (!resTeacher.ok || !teacherData?.teacher?.id) {
          setError('Teacher profile not found.');
          setLoading(false);
          return;
        }

        // 3. Get classes/schedule for this teacher
        const resClasses = await fetch(`/api/teachers/${teacherData.teacher.id}/schedule`);
        const data = await resClasses.json();
        if (!resClasses.ok) {
          setError(data.error || 'Failed to fetch classes.');
          setLoading(false);
          return;
        }
        setClasses(data.classes || []);
      } catch (e) {
        setError('Failed to load schedule.');
      } finally {
        setLoading(false);
      }
    }
    fetchSchedule();
  }, []);

  if (loading) return <div>Loading schedule...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  if (!classes.length) {
    return <div className="text-gray-500">No classes scheduled.</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Teaching Schedule</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-3 text-left">Class</th>
              <th className="p-3 text-left">Room</th>
              <th className="p-3 text-left">Term</th>
              <th className="p-3 text-left">Weekday</th>
              <th className="p-3 text-left">Start</th>
              <th className="p-3 text-left">End</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.room}</td>
                <td className="p-3">{c.schedule?.term}</td>
                <td className="p-3">{c.schedule?.weekday}</td>
                <td className="p-3">{c.schedule?.startTime}</td>
                <td className="p-3">{c.schedule?.endTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}