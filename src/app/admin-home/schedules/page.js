'use client';
import { useEffect, useState, useRef } from 'react';
import ScheduleForm from '@/app/components/ScheduleForm';

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  function fetchSchedules() {
    setLoading(true);
    fetch('/api/schedules').then(res => res.json()).then(data => {
      setSchedules(data.schedules || []);
      setLoading(false);
    });
  }

  async function addSchedule(form, setError) {
    const res = await fetch('/api/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setShowAdd(false);
      setSuccessMsg('Schedule added!');
      const data = await res.json();
      setSchedules(s => [...s, data.schedule]);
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

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this schedule?')) return;
    setDeletingId(id);
    const res = await fetch(`/api/schedules/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSchedules(schedules => schedules.filter(s => s.id !== id));
      setSuccessMsg('Schedule deleted!');
      setTimeout(() => setSuccessMsg(''), 1800);
    }
    setDeletingId(null);
  }

  async function handleDeleteAll() {
    if (!window.confirm('Delete ALL schedules? This cannot be undone. All the classes linked with this schedule will be unlinked.')) return;
    setDeletingAll(true);
    const res = await fetch('/api/schedules', { method: 'DELETE' });
    if (res.ok) {
      setSchedules([]);
      setSuccessMsg('All schedules deleted!');
      setTimeout(() => setSuccessMsg(''), 1800);
    }
    setDeletingAll(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Schedules</h1>
        <div className="flex items-center gap-2">
          <button
            className="bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded shadow hover:bg-red-200 transition"
            onClick={handleDeleteAll}
            disabled={deletingAll}
            title="Delete all schedules"
          >
            {deletingAll ? 'Deleting All...' : 'Delete All'}
          </button>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded shadow ml-2" onClick={() => setShowAdd(true)}>
            Add Schedule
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
            <h2 className="text-lg font-semibold mb-3 text-indigo-800">Add Schedule</h2>
            <ScheduleForm onSubmit={addSchedule} />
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
              <th className="p-3 text-left">Term</th>
              <th className="p-3 text-left">Weekday</th>
              <th className="p-3 text-left">Start</th>
              <th className="p-3 text-left">End</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center p-6">Loading...</td>
              </tr>
            ) : schedules.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center p-6 text-gray-400">No schedules found</td>
              </tr>
            ) : (
              schedules.map(s => (
                <tr key={s.id} className="border-b">
                  <td className="p-3">{s.term}</td>
                  <td className="p-3">{s.weekday}</td>
                  <td className="p-3">{s.startTime}</td>
                  <td className="p-3">{s.endTime}</td>
                  <td className="p-3">
                    <button
                      className="text-red-600 hover:underline"
                      disabled={deletingId === s.id}
                      onClick={() => handleDelete(s.id)}
                    >
                      {deletingId === s.id ? 'Deleting...' : 'Delete'}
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