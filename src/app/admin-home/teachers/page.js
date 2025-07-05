'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AcademicCapIcon, PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchTeachers() {
    setLoading(true);
    const res = await fetch('/api/teachers');
    const data = await res.json();
    if (res.ok) setTeachers(data.teachers);
    else {
        console.error('Failed to fetch teachers:', data);
        setError(data.error || 'Failed to fetch');
    }
    setLoading(false);
  }

  useEffect(() => { fetchTeachers(); }, []);

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this teacher?')) return;
    const res = await fetch(`/api/teachers/${id}`, { method: 'DELETE' });
    if (res.ok) fetchTeachers();
    else alert('Failed to delete');
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <AcademicCapIcon className="h-8 w-8 text-indigo-600" />
          Manage Teachers
        </h1>
        <Link
          href="/admin-home/teachers/new"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded shadow transition"
        >
          <PlusIcon className="h-5 w-5" />
          Add Teacher
        </Link>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-xl shadow">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-3 text-left">#</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Contact</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers?.map((t, i) => (
                <tr key={t.id} className="border-b">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3">{t.name}</td>
                  <td className="p-3">{t.user.email}</td>
                  <td className="p-3">{t.contactInfo}</td>
                  <td className="p-3 flex gap-2">
                    <Link
                      href={`/admin-home/teachers/${t.id}/edit`}
                      className="text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      <PencilSquareIcon className="h-5 w-5" /> Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="text-red-600 hover:underline flex items-center gap-1"
                    >
                      <TrashIcon className="h-5 w-5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {teachers?.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-400">
                    No teachers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}