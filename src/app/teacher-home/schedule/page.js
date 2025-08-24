'use client';

import { useEffect, useState } from 'react';

export default function TeacherSchedulePage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchSchedule() {
      try {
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

        const resTeacher = await fetch(`/api/teachers/user/${userData.user.id}`);
        const teacherData = await resTeacher.json();
        if (!resTeacher.ok || !teacherData?.teacher?.id) {
          setError('Teacher profile not found.');
          setLoading(false);
          return;
        }

        const resClasses = await fetch(`/api/teachers/${teacherData.teacher.id}/schedule`);
        const data = await resClasses.json();
        if (!resClasses.ok) {
          setError(data.error || 'Failed to fetch classes.');
          setLoading(false);
          return;
        }

        // Flatten classes with multiple schedules into row-per-schedule
        const allRows = [];
        (data.classes || []).forEach(cls => {
          if (cls.schedules && cls.schedules.length > 0) {
            cls.schedules.forEach(sch => {
              allRows.push({
                classId: cls.id,
                className: cls.name,
                room: cls.room,
                schedule: sch
              });
            });
          } else {
            allRows.push({
              classId: cls.id,
              className: cls.name,
              room: cls.room,
              schedule: null
            });
          }
        });
        setRows(allRows);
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
  if (!rows.length) {
    return <div className="text-gray-500">No classes scheduled.</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Teaching Schedule</h1>
      <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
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
            {rows.map((r, i) => (
              <tr key={`${r.classId}-${i}`} className="border-b">
                <td className="p-3">{r.className}</td>
                <td className="p-3">{r.room}</td>
                <td className="p-3">{r.schedule?.term || '-'}</td>
                <td className="p-3">{r.schedule?.weekday || '-'}</td>
                <td className="p-3">{r.schedule?.startTime || '-'}</td>
                <td className="p-3">{r.schedule?.endTime || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}