'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UsersIcon, PencilSquareIcon, TrashIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import StudentForm from '@/app/components/StudentForm';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  async function fetchStudents() {
    setLoading(true);
    const res = await fetch('/api/students');
    const data = await res.json();
    if (res.ok) setStudents(data.students || []);
    else setError(data.error || 'Failed to fetch');
    setLoading(false);
  }

  useEffect(() => { fetchStudents(); }, []);

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
    if (res.ok) fetchStudents();
    else alert('Failed to delete');
  }

  async function addStudent(form, setError) {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setModalOpen(false);
      fetchStudents();
    } else {
      setError((await res.json()).error || 'Failed to add');
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <UsersIcon className="h-8 w-8 text-indigo-600" />
          Manage Students
        </h1>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded shadow transition"
        >
          <PlusIcon className="h-5 w-5" />
          Add Student
        </button>
      </div>

      {/* Students Table */}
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
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-400">
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((s, i) => (
                  <tr key={s.id} className="border-b">
                    <td className="p-3">{i + 1}</td>
                    <td className="p-3">{s.name}</td>
                    <td className="p-3">{s.user?.email || '-'}</td>
                    <td className="p-3">{s.contactInfo}</td>
                    <td className="p-3">{s.enrollmentStatus}</td>
                    <td className="p-3 flex gap-2">
                      <Link
                        href={`/admin-home/students/${s.id}/edit`}
                        className="text-indigo-600 hover:underline flex items-center gap-1"
                      >
                        <PencilSquareIcon className="h-5 w-5" /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-red-600 hover:underline flex items-center gap-1"
                      >
                        <TrashIcon className="h-5 w-5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Student Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto relative animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={() => setModalOpen(false)}
              aria-label="Close"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
            <h2 className="text-lg font-bold mb-4 text-indigo-800">Add Student</h2>
            <StudentForm onSubmit={addStudent} />
          </div>

          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(20px);}
              to { opacity: 1; transform: none;}
            }
            .animate-fadeIn { animation: fadeIn 0.2s ease; }
          `}</style>
        </div>
      )}
    </div>
  );
}
