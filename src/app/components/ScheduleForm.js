'use client';
import { useState } from 'react';

export default function ScheduleForm({ initial = { term: '', weekday: '', startTime: '', endTime: '' }, isEdit = false, onSubmit, submitting }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }
  function handleSubmit(e) {
    e.preventDefault();
    if (!form.term || !form.weekday || !form.startTime || !form.endTime) {
      setError('All fields are required');
      return;
    }
    onSubmit(form, setError);
  }
  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow flex flex-col gap-4 max-w-md mx-auto">
      <div>
        <label className="block text-sm font-medium mb-1">Term</label>
        <input name="term" placeholder='Fall 2026' value={form.term} onChange={handleChange} className="input input-bordered w-full" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Weekday</label>
        <input name="weekday" placeholder='Monday' value={form.weekday} onChange={handleChange} className="input input-bordered w-full" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Start Time</label>
        <input name="startTime" value={form.startTime} onChange={handleChange} className="input input-bordered w-full" placeholder="09:00" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">End Time</label>
        <input name="endTime" value={form.endTime} onChange={handleChange} className="input input-bordered w-full" placeholder="10:00" />
      </div>
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <button
        type="submit"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded mt-2 transition"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : isEdit ? 'Update Schedule' : 'Add Schedule'}
      </button>
    </form>
  );
}