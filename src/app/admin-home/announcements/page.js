'use client';
import { useState } from "react";

export default function AdminAnnouncementPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);


  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify({ title, body }),
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error posting announcement");
      setSuccess('Announcement posted!');
      setTitle('');
      setBody('');
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Create Announcement</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 flex flex-col gap-4">
        <input
          className="input input-bordered"
          placeholder="Title"
          value={title}
          maxLength={100}
          onChange={e => setTitle(e.target.value)}
          required
        />
        <textarea
          className="input input-bordered"
          placeholder="Announcement body..."
          value={body}
          rows={5}
          maxLength={1000}
          onChange={e => setBody(e.target.value)}
          required
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 shadow transition"
          disabled={submitting}
        >
          {submitting ? 'Posting...' : 'Post Announcement'}
        </button>
        {success && <div className="text-green-700">{success}</div>}
        {error && <div className="text-red-600">{error}</div>}
      </form>
    </div>
  );
}