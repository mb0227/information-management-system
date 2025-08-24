'use client';
import { useState, useRef, useEffect } from 'react';
import ClassForm from '@/app/components/ClassForm';

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editClass, setEditClass] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const modalRef = useRef(null);

  async function fetchAll() {
    setLoading(true);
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

  useEffect(() => {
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
      await fetchAll();
      setTimeout(() => setSuccessMsg(''), 1800);
    } else {
      setError((await res.json()).error || 'Failed to add');
    }
  }

  async function updateClass(form, setError) {
    if (!editClass) return;
    const res = await fetch(`/api/classes/${editClass.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setEditClass(null);
      setSuccessMsg('Class updated!');
      await fetchAll();
      setTimeout(() => setSuccessMsg(''), 1800);
    } else {
      setError((await res.json()).error || 'Failed to update');
    }
  }

  function closeModal() {
    setShowAdd(false);
  }

  useEffect(() => {
    if (!showAdd && !editClass) return;
    function onKey(e) {
      if (e.key === 'Escape') {
        if (showAdd) setShowAdd(false);
        if (editClass) setEditClass(null);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAdd, editClass]);

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this class?')) return;
    setDeletingId(id);
    const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSuccessMsg('Class deleted!');
      await fetchAll();
      setTimeout(() => setSuccessMsg(''), 1800);
    }
    setDeletingId(null);
  }

  async function handleDeleteAll() {
    if (!window.confirm('Delete ALL classes? This cannot be undone.')) return;
    setDeletingAll(true);
    const res = await fetch('/api/classes', { method: 'DELETE' });
    if (res.ok) {
      setSuccessMsg('All classes deleted!');
      await fetchAll();
      setTimeout(() => setSuccessMsg(''), 1800);
    }
    setDeletingAll(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Classes</h1>
        <div className="flex items-center gap-2">
          <button
            className="bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded shadow hover:bg-red-200 transition"
            onClick={handleDeleteAll}
            disabled={deletingAll}
            title="Delete all classes"
          >
            {deletingAll ? 'Deleting All...' : 'Delete All'}
          </button>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded shadow ml-2" onClick={() => setShowAdd(true)}>
            Add Class
          </button>
        </div>
      </div>
      {successMsg && (
        <div className="mb-4 p-3 rounded bg-green-50 text-green-700 font-medium w-full text-center shadow-sm border border-green-200">
          {successMsg}
        </div>
      )}
      {showAdd && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/30"
          onClick={closeModal}
        >
          <div
            ref={modalRef}
            className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative animate-fadeIn max-h-[92vh] overflow-y-auto"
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
            <ClassForm
              onSubmit={addClass}
              teachers={teachers}
              schedules={schedules}
              isEdit={false}
            />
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
      {editClass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          onClick={() => setEditClass(null)}
        >
          <div
            ref={modalRef}
            className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative animate-fadeIn max-h-[92vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
            tabIndex={0}
            aria-modal="true"
            role="dialog"
          >
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
              onClick={() => setEditClass(null)}
              aria-label="Close"
              tabIndex={0}
            >
              ×
            </button>
            <h2 className="text-lg font-semibold mb-3 text-indigo-800">Edit Class</h2>
            <ClassForm
              initial={{
                name: editClass.name,
                teacherId: editClass.teacherId,
                room: editClass.room,
                scheduleIds: (editClass.schedules || []).map(s => s.id)
              }}
              teachers={teachers}
              schedules={schedules}
              isEdit={true}
              onSubmit={updateClass}
              submitting={false}
            />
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
      <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
        <table className="min-w-full bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Teacher</th>
              <th className="p-3 text-left">Room</th>
              <th className="p-3 text-left">Schedules</th>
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
                    {c.schedules && c.schedules.length > 0
                      ? c.schedules.map(s =>
                        <div key={s.id}>
                          {s.term} - {s.weekday} {s.startTime}-{s.endTime}
                        </div>
                      )
                      : '-'}
                  </td>
                  <td className="p-3 flex gap-3">
                    <button
                      className="text-indigo-600 hover:underline"
                      onClick={() => setEditClass(c)}
                    >
                      Edit
                    </button>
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