'use client';

import { useEffect, useState } from 'react';
import { CalendarDaysIcon } from '@heroicons/react/24/outline';

export default function ParentAttendancePage() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/parents/attendance')
      .then(r => r.json())
      .then(data => setChildren(data.children || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8 max-h-[650px] overflow-y-auto">
      <h1 className="text-2xl font-bold text-indigo-700 mb-6 flex items-center gap-2">
        <CalendarDaysIcon className="h-7 w-7 text-indigo-600" />
        View Child's Attendance
      </h1>
      {loading && <div className="text-gray-600">Loading attendance...</div>}
      {!loading && children.length === 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 px-6 py-4 rounded shadow">
          No linked children found.
        </div>
      )}
      {children.map(child => (
        <div key={child.id} className="mb-8 bg-white rounded-xl shadow p-6">
          <div className="font-semibold text-lg text-indigo-800 mb-4">
            {child.name}
          </div>
          {child.attendance.length === 0 ? (
            <div className="text-gray-600 ml-2">No attendance records yet.</div>
          ) : (
            <table className="min-w-full max-h-[650px] overflow-y-auto bg-white rounded shadow border">
              <thead>
                <tr className="bg-indigo-50 text-indigo-800">
                  <th className="p-2 text-left">Class</th>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {child.attendance.map((a, idx) => (
                  <tr key={a.classId + '-' + a.date + '-' + idx} className="hover:bg-indigo-50">
                    <td className="p-2">{a.className}</td>
                    <td className="p-2 text-xs text-gray-500">{new Date(a.dateTime).toLocaleDateString()}</td>
                    <td className={`p-2 font-bold ${a.status === 'Present' ? 'text-green-700' : a.status === 'Absent' ? 'text-red-600' : 'text-yellow-600'}`}>
                      {a.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
}