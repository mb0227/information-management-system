'use client';
import { useEffect, useState, useRef } from 'react';
import ClassForm from '@/app/components/ClassForm';

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const modalRef = useRef(null);

  useEffect(() => {
    async function fetchAll() {
      const [clsRes, tchRes, schRes] = await Promise.all([
        fetch('/api/classes'),
        fetch('/api/teachers'),
        fetch('/api/schedules')
      ]);
      const clsData = await clsRes.json();
      const tchData = await tchRes.json();
      const schData = await schRes.json();
      setClasses(clsData.classes || []);
      setTeachers(tchData.teachers || []);
      setSchedules(schData.schedules || []);
      setLoading(false);
    }
    fetchAll();
  }, []);

  async function addClass(form, setError) {
    const res = await fetch('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setShowAdd(false);
      setSuccessMsg('Class added!');
      const data = await res.json();
      setClasses(c => [...c, data.class]);
      setTimeout(() => setSuccessMsg(''), 1800);
    } else {
      setError((await res.json()).error || 'Failed to add');
    }
  }

  function closeModal() {
    setShowAdd(false);
  }

  useEffect(() => {
    if (!showAdd) return;
    function onKey(e) {
      if (e.key === 'Escape') closeModal();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAdd]);

  // Delete class
  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this class?')) return;
    setDeletingId(id);
    const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setClasses(classes => classes.filter(c => c.id !== id));
      setSuccessMsg('Class deleted!');
      setTimeout(() => setSuccessMsg(''), 1800);
    }
    setDeletingId(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Classes</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded shadow" onClick={() => setShowAdd(true)}>
          Add Class
        </button>
      </div>
      {successMsg && (
        <div className="mb-4 p-3 rounded bg-green-50 text-green-700 font-medium w-full text-center shadow-sm border border-green-200">
          {successMsg}
        </div>
      )}
      {/* Modal for Add Class */}
      {showAdd && (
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
            <h2 className="text-lg font-semibold mb-3 text-indigo-800">Add Class</h2>
            <ClassForm onSubmit={addClass} teachers={teachers} schedules={schedules} />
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
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Teacher</th>
              <th className="p-3 text-left">Room</th>
              <th className="p-3 text-left">Schedule</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center p-6">Loading...</td>
              </tr>
            ) : classes.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center p-6 text-gray-400">No classes found</td>
              </tr>
            ) : (
              classes.map(c => (
                <tr key={c.id} className="border-b">
                  <td className="p-3">{c.name}</td>
                  <td className="p-3">{c.teacher?.name || '-'} ({c.teacher?.user?.email || '-'})</td>
                  <td className="p-3">{c.room}</td>
                  <td className="p-3">
                    {c.schedule ?
                      `${c.schedule.term} - ${c.schedule.weekday} ${c.schedule.startTime}-${c.schedule.endTime}` : '-'}
                  </td>
                  <td className="p-3">
                    <button
                      className="text-red-600 hover:underline"
                      disabled={deletingId === c.id}
                      onClick={() => handleDelete(c.id)}
                    >
                      {deletingId === c.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}