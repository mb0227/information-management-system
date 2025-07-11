'use client';
import { useState, useRef } from 'react';

export default function ClassForm({
  initial = { name: '', teacherId: '', room: '', scheduleId: '' },
  teachers = [],
  schedules = [],
  isEdit = false,
  onSubmit,
  submitting
}) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');

  const teacherInputRef = useRef(null);
  const scheduleInputRef = useRef(null);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.teacherId || !form.room || !form.scheduleId) {
      setError('All fields are required');
      return;
    }
    onSubmit(form, setError);
  }

  function handleTeacherSelect(value) {
    const selected = teachers.find(
      t => `${t.name} (${t.user.email})` === value
    );
    if (selected) {
      setForm({ ...form, teacherId: selected.id });
    }
  }

  function handleScheduleSelect(value) {
    const selected = schedules.find(
      s =>
        `${s.term} - ${s.weekday} ${s.startTime}-${s.endTime}` === value
    );
    if (selected) {
      setForm({ ...form, scheduleId: selected.id });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow flex flex-col gap-4 max-w-md mx-auto">
      <div>
        <label className="block text-sm font-medium mb-1">Class Name</label>
        <input name="name" value={form.name} onChange={handleChange} className="input input-bordered w-full" />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Teacher</label>
        <input
          ref={teacherInputRef}
          list="teachers"
          placeholder="Search or select a teacher"
          className="input input-bordered w-full"
          onChange={e => handleTeacherSelect(e.target.value)}
        />
        <datalist id="teachers">
          {teachers.map(t => (
            <option key={t.id} value={`${t.name} (${t.user.email})`} />
          ))}
        </datalist>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Room</label>
        <input name="room" value={form.room} onChange={handleChange} className="input input-bordered w-full" />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Schedule</label>
        <input
          ref={scheduleInputRef}
          list="schedules"
          placeholder="Search or select a schedule"
          className="input input-bordered w-full"
          onChange={e => handleScheduleSelect(e.target.value)}
        />
        <datalist id="schedules">
          {schedules.map(s => (
            <option
              key={s.id}
              value={`${s.term} - ${s.weekday} ${s.startTime}-${s.endTime}`}
            />
          ))}
        </datalist>
      </div>

      {error && <div className="text-red-500 text-sm">{error}</div>}

      <button
        type="submit"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded mt-2 transition"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : isEdit ? 'Update Class' : 'Add Class'}
      </button>
    </form>
  );
}
