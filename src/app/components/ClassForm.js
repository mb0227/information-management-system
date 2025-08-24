'use client';
import { useState, useEffect } from 'react';

export default function ClassForm({
  initial = { name: '', teacherId: '', room: '', scheduleIds: [] },
  teachers = [],
  schedules = [],
  isEdit = false,
  onSubmit,
  submitting
}) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [scheduleSearch, setScheduleSearch] = useState('');
  const [teacherSearch, setTeacherSearch] = useState('');
  
  const filteredTeachers = teachers.filter(t =>
  `${t.name} ${t.user.email}`.toLowerCase().includes(teacherSearch.toLowerCase())
  );


  useEffect(() => {
    setForm(f => ({
      ...f,
      name: initial.name || '',
      teacherId: initial.teacherId || '',
      room: initial.room || '',
      scheduleIds: initial.scheduleIds || [],
    }));
  }, [initial.name, initial.teacherId, initial.room, JSON.stringify(initial.scheduleIds)]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }

  function handleTeacherSelect(value) {
    const selected = teachers.find(
      t => `${t.name} (${t.user.email})` === value
    );
    if (selected) {
      setForm({ ...form, teacherId: selected.id });
    }
  }

  function handleScheduleChange(scheduleId) {
    setForm(prev => {
      const alreadySelected = prev.scheduleIds.includes(scheduleId);
      return {
        ...prev,
        scheduleIds: alreadySelected
          ? prev.scheduleIds.filter(id => id !== scheduleId)
          : [...prev.scheduleIds, scheduleId]
      };
    });
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.teacherId || !form.room || !form.scheduleIds.length) {
      setError('All fields are required');
      return;
    }
    onSubmit(form, setError);
  }

  const filteredSchedules = schedules.filter(s =>
    `${s.term} ${s.weekday} ${s.startTime}-${s.endTime}`.toLowerCase().includes(scheduleSearch.toLowerCase())
  );

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow flex flex-col gap-4 max-w-md mx-auto">

      <div>
        <label className="block text-sm font-medium mb-1">Class Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Teacher</label>

        {/* Teacher search input */}
        <input
          type="text"
          placeholder="Search teacher..."
          value={
            form.teacherId
              ? (teachers.find(t => t.id === form.teacherId)
                ? `${teachers.find(t => t.id === form.teacherId).name} (${teachers.find(t => t.id === form.teacherId).user.email})`
                : '')
              : ''
          }
          onChange={e => setForm({ ...form, teacherId: '' }) || setTeacherSearch(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
        />

        {/* List of matching teachers */}
        <div className="max-h-30 overflow-y-auto border border-gray-300 rounded-md p-2 bg-gray-50">
          {filteredTeachers.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-2">No matching teachers.</div>
          ) : (
            <div className="space-y-1">
              {filteredTeachers.map(t => {
                const isSelected = form.teacherId === t.id;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center gap-2 p-2 rounded cursor-pointer text-sm transition-colors ${isSelected
                        ? 'bg-indigo-100 text-indigo-900'
                        : 'hover:bg-gray-100'
                      }`}
                    onClick={() => setForm({ ...form, teacherId: t.id })}
                  >
                    <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${isSelected
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'border-gray-300'
                      }`}>
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <span className="flex-1">
                      {t.name} ({t.user.email})
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Room</label>
        <input
          name="room"
          value={form.room}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Schedules</label>

        <input
          type="text"
          placeholder="Search schedule..."
          value={scheduleSearch}
          onChange={e => setScheduleSearch(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
        />

        {form.scheduleIds.length > 0 && (
          <div className="mb-2 p-2 bg-indigo-50 rounded-md">
            <div className="text-xs font-medium text-indigo-700 mb-1">Selected ({form.scheduleIds.length}):</div>
            <div className="flex flex-wrap gap-1">
              {form.scheduleIds.map(id => {
                const sched = schedules.find(s => s.id === id);
                return sched ? (
                  <span key={id} className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full">
                    {sched.term} {sched.weekday} {sched.startTime}-{sched.endTime}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}

        <div className="max-h-30 overflow-y-auto border border-gray-300 rounded-md p-2 bg-gray-50">
          {filteredSchedules.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-2">No matching schedules.</div>
          ) : (
            <div className="space-y-1">
              {filteredSchedules.map(s => {
                const isSelected = form.scheduleIds.includes(s.id);
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2 p-2 rounded cursor-pointer text-sm transition-colors ${isSelected
                        ? 'bg-indigo-100 text-indigo-900'
                        : 'hover:bg-gray-100'
                      }`}
                    onClick={() => handleScheduleChange(s.id)}
                  >
                    <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${isSelected
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'border-gray-300'
                      }`}>
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <span className="flex-1">
                      {s.term} - {s.weekday} {s.startTime}-{s.endTime}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {error && <div className="text-red-500 text-sm">{error}</div>}

      <button
        type="submit"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded mt-2 transition disabled:opacity-50"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : isEdit ? 'Update Class' : 'Add Class'}
      </button>
    </form>
  );
}