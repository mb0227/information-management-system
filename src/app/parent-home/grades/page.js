'use client';

import { useEffect, useState } from 'react';
import { ChartBarSquareIcon } from '@heroicons/react/24/outline';

export default function ParentGradesPage() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/parents/grades')
      .then(r => r.json())
      .then(data => setChildren(data.children || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-indigo-700 mb-6 flex items-center gap-2">
        <ChartBarSquareIcon className="h-7 w-7 text-indigo-600" />
        View Child's Grades
      </h1>
      {loading && <div className="text-gray-600">Loading grades...</div>}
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
          {child.grades.length === 0 ? (
            <div className="text-gray-600 ml-2">No grades recorded yet.</div>
          ) : (
            <table className="min-w-full bg-white rounded shadow border">
              <thead>
                <tr className="bg-indigo-50 text-indigo-800">
                  <th className="p-2 text-left">Class</th>
                  <th className="p-2 text-left">Grade</th>
                  <th className="p-2 text-left">Graded At</th>
                </tr>
              </thead>
              <tbody>
                {child.grades.map(g => (
                  <tr key={g.classId} className="hover:bg-indigo-50">
                    <td className="p-2">{g.className}</td>
                    <td className="p-2 font-bold">{g.value}</td>
                    <td className="p-2 text-xs text-gray-500">{new Date(g.gradedAt).toLocaleString()}</td>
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