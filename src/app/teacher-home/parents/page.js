'use client';
import { useEffect, useState, useRef } from 'react';
import ParentForm from '@/app/components/ParentForm';

export default function ManageParentsPage() {
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddParent, setShowAddParent] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const modalRef = useRef(null);
  const inputRefs = useRef({}); // To track individual input refs per student

  // Fetch students and parents
  useEffect(() => {
    async function fetchAll() {
      const stuRes = await fetch('/api/students');
      const parRes = await fetch('/api/parents');
      const stuData = await stuRes.json();
      const parData = await parRes.json();
      setStudents(stuData.students || []);
      setParents(parData.parents || []);
      setLoading(false);
    }
    fetchAll();
  }, []);

  // Link/unlink parent to student
  async function linkParent(studentId, parentId) {
    const res = await fetch(`/api/students/${studentId}/parent`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId }),
    });
    if (res.ok) {
      setStudents(students =>
        students.map(s => s.id === studentId ? { ...s, parentId } : s)
      );

      // Clear input field after link/unlink
      const ref = inputRefs.current[studentId];
      if (ref) ref.value = '';
    }
  }

  // Add new parent
  async function addParent(form, setError) {
    const res = await fetch('/api/parents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAddParent(false);
      setSuccessMsg('Parent added!');
      const parRes = await fetch('/api/parents');
      const parData = await parRes.json();
      setParents(parData.parents || []);
      setTimeout(() => setSuccessMsg(''), 1800);
    } else {
      setError((await res.json()).error || 'Failed to add');
    }
  }

  function closeModal() {
    setShowAddParent(false);
  }

  useEffect(() => {
    if (!showAddParent) return;
    function onKey(e) {
      if (e.key === 'Escape') closeModal();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddParent]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Link/Unlink Parents</h1>
        <button
          className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 transition"
          onClick={() => setShowAddParent(true)}
        >
          Add Parent
        </button>
      </div>

      {successMsg && (
        <div className="mb-4 p-3 rounded bg-green-50 text-green-700 font-medium w-full text-center shadow-sm border border-green-200">
          {successMsg}
        </div>
      )}

      {/* Modal for Add Parent */}
      {showAddParent && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/30"
          onClick={closeModal}
        >
          <div
            ref={modalRef}
            className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative animate-fadeIn"
            onClick={e => e.stopPropagation()}
            tabIndex={0}
            aria-modal="true"
            role="dialog"
          >
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
              onClick={closeModal}
              aria-label="Close"
              tabIndex={0}
            >
              ×
            </button>
            <h2 className="text-lg font-semibold mb-3 text-indigo-800">Add Parent</h2>
            <ParentForm onSubmit={addParent} />
          </div>
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(30px);}
              to { opacity: 1; transform: none;}
            }
            .animate-fadeIn { animation: fadeIn 0.16s ease; }
          `}</style>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-3 text-left whitespace-nowrap">Student</th>
              <th className="p-3 text-left whitespace-nowrap">Parent</th>
              <th className="p-3 text-left whitespace-nowrap">Change Parent</th>
              <th className="p-3 text-left whitespace-nowrap">Unlink</th>
            </tr>
          </thead>
          <tbody>
            {students.map(s => (
              <tr key={s.id} className="border-b">
                <td className="p-3">{s.name}</td>
                <td className="p-3">
                  {s.parentId
                    ? (parents.find(p => p.id === s.parentId)?.name || 'Linked')
                    : <span className="text-gray-400">None</span>}
                </td>
                <td className="p-3">
                  <div className="relative">
                    <input
                      ref={el => inputRefs.current[s.id] = el}
                      list={`parents-list-${s.id}`}
                      className="input input-bordered"
                      placeholder="Search parent by name or email"
                      onChange={e => {
                        const parent = parents.find(p =>
                          `${p.name} (${p.user.email})` === e.target.value
                        );
                        if (parent) {
                          linkParent(s.id, parent.id);
                        }
                      }}
                    />
                    <datalist id={`parents-list-${s.id}`}>
                      {parents.map(p => (
                        <option key={p.id} value={`${p.name} (${p.user.email})`} />
                      ))}
                    </datalist>
                  </div>
                </td>
                <td className="p-3">
                  {s.parentId && (
                    <button
                      onClick={() => linkParent(s.id, null)}
                      className="text-red-600 underline"
                    >
                      Unlink
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center text-gray-400 p-6">No students found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
