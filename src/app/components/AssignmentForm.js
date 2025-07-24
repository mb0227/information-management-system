'use client';

import { useState } from 'react';

export default function AssignmentForm({ classId, onCreated, onCancel }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    resource: null,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  function handleFile(e) {
    setForm(f => ({ ...f, resource: e.target.files[0] }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.title || !form.description || !form.dueDate) {
      setError('All fields are required.');
      return;
    }
    setSubmitting(true);
    let resourceUrl = null;

    // Upload resource file if present (optional)
    if (form.resource) {
      const fd = new FormData();
      fd.append('file', form.resource);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (res.ok) {
        resourceUrl = data.url;
      } else {
        setError('Failed to upload resource file.');
        setSubmitting(false);
        return;
      }
    }

    // Save assignment
    const res = await fetch('/api/teachers/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classId,
        title: form.title,
        description: form.description,
        dueDate: form.dueDate,
        resourceUrl,
      }),
    });
    if (res.ok) {
      setForm({ title: '', description: '', dueDate: '', resource: null });
      if (onCreated) onCreated();
    } else {
      setError('Failed to create assignment.');
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow flex flex-col gap-3 mb-6">
      <h3 className="font-bold mb-1 text-indigo-700">Create Assignment</h3>
      <div>
        <label className="block text-sm mb-1">Title</label>
        <input name="title" value={form.title} onChange={handleChange} className="input input-bordered w-full" />
      </div>
      <div>
        <label className="block text-sm mb-1">Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} className="input input-bordered w-full" rows={3} />
      </div>
      <div>
        <label className="block text-sm mb-1">Due Date</label>
        <input name="dueDate" type="datetime-local" value={form.dueDate} onChange={handleChange} className="input input-bordered w-full" />
      </div>
      <div>
        <label className="block text-sm mb-1">Resource File (optional)</label>
        <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg" onChange={handleFile} />
      </div>
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <div className="flex gap-2 mt-2">
        <button type="submit" disabled={submitting} className="bg-indigo-600 text-white px-4 py-2 rounded">
          {submitting ? 'Submitting...' : 'Create'}
        </button>
        <button type="button" className="px-4 py-2 rounded border" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}