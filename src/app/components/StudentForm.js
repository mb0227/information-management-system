'use client';
import { useState } from 'react';

export default function StudentForm({
  initial = { name: '', contactInfo: '', enrollmentStatus: '', email: '', password: '' },
  isEdit = false,
  onSubmit,
  submitting
}) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.contactInfo || !form.enrollmentStatus || !form.email || (!isEdit && !form.password)) {
      setError('All fields are required');
      return;
    }
    onSubmit(form, setError);
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow flex flex-col gap-4 max-w-md mx-auto">
      <div>
        <label className="block text-sm font-medium mb-1">Full Name</label>
        <input name="name" value={form.name} onChange={handleChange}
          className="input input-bordered w-full" autoComplete="off" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Contact Info</label>
        <input name="contactInfo" value={form.contactInfo} onChange={handleChange}
          className="input input-bordered w-full" autoComplete="off" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Enrollment Status</label>
        <input name="enrollmentStatus" value={form.enrollmentStatus} onChange={handleChange}
          className="input input-bordered w-full" autoComplete="off" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input name="email" value={form.email} onChange={handleChange}
          className="input input-bordered w-full" autoComplete="off" type="email" />
      </div>
      {!isEdit && (
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input name="password" value={form.password} onChange={handleChange}
            className="input input-bordered w-full" type="password" />
        </div>
      )}
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <button
        type="submit"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded mt-2 transition"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : isEdit ? 'Update Student' : 'Add Student'}
      </button>
    </form>
  );
}