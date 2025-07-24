'use client';
import { useState } from 'react';
import ClassForm from './ClassForm';

export default function EditClassModal({
  classToEdit,
  teachers,
  schedules,
  onClose,
  onUpdated,
}) {
  const [submitting, setSubmitting] = useState(false);

  async function handleEdit(form, setError) {
    setSubmitting(true);
    const res = await fetch(`/api/classes/${classToEdit.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        teacherId: form.teacherId,
        room: form.room,
        scheduleIds: form.scheduleIds
      }),
    });
    if (res.ok) {
      if (onUpdated) await onUpdated();
      onClose();
    } else {
      setError('Failed to update class');
    }
    setSubmitting(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative animate-fadeIn"
        onClick={e => e.stopPropagation()}
        tabIndex={0}
        aria-modal="true"
        role="dialog"
      >
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
          onClick={onClose}
          aria-label="Close"
          tabIndex={0}
        >
          ×
        </button>
        <h2 className="text-lg font-semibold mb-3 text-indigo-800">Edit Class</h2>
        <ClassForm
          initial={{
            name: classToEdit.name,
            teacherId: classToEdit.teacherId,
            room: classToEdit.room,
            scheduleIds: classToEdit.schedules.map(s => s.id),
          }}
          teachers={teachers}
          schedules={schedules}
          isEdit={true}
          onSubmit={handleEdit}
          submitting={submitting}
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
  );
}