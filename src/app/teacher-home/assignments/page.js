'use client';

import { useEffect, useState } from 'react';
import AssignmentForm from '@/app/components/AssignmentForm';

export default function TeacherAssignmentsPage() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewAssignment, setViewAssignment] = useState(null);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');

  // Fetch teacher's classes on mount
  useEffect(() => {
    async function loadClasses() {
      setLoadingClasses(true);
      setError('');
      try {
        const resMe = await fetch('/api/auth/me');
        const me = await resMe.json();
        if (!me?.user?.id) return setError('Not authenticated.');
        const resTeacher = await fetch(`/api/teachers/user/${me.user.id}`);
        const teacherData = await resTeacher.json();
        if (!teacherData?.teacher?.id) return setError('Teacher profile not found.');
        const resClasses = await fetch(`/api/teachers/${teacherData.teacher.id}/classes`);
        const classData = await resClasses.json();
        setClasses(classData.classes || []);
      } catch (e) {
        setError('Failed to load your classes.');
      } finally {
        setLoadingClasses(false);
      }
    }
    loadClasses();
  }, []);

  // Fetch assignments for selected class
  useEffect(() => {
    if (!selectedClassId) {
      setAssignments([]);
      return;
    }
    setLoadingAssignments(true);
    setError('');
    fetch(`/api/teachers/assignments?classId=${selectedClassId}`)
      .then(r => r.json())
      .then(data => setAssignments(data.assignments || []))
      .catch(() => setError('Failed to load assignments.'))
      .finally(() => setLoadingAssignments(false));
  }, [selectedClassId, refreshKey]);

  // After creating assignment, refresh assignment list
  function handleAssignmentCreated() {
    setShowForm(false);
    setRefreshKey(k => k + 1); // triggers assignment refetch
  }

  if (loadingClasses) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!classes.length) return <div className="text-gray-500">You have no classes assigned.</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Assignments</h1>
      <div className="flex gap-4 items-center mb-4">
        <label htmlFor="class-select" className="font-medium text-gray-700">Class:</label>
        <select
          id="class-select"
          className="input input-bordered"
          value={selectedClassId}
          onChange={e => setSelectedClassId(e.target.value)}
        >
          <option value="">-- Select a class --</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.room})
            </option>
          ))}
        </select>
        {selectedClassId && (
          <button className="bg-indigo-600 text-white rounded px-4 py-2 ml-4 hover:bg-indigo-700" onClick={() => setShowForm(true)}>
            + Create Assignment
          </button>
        )}
      </div>

      {showForm && selectedClassId && (
        <AssignmentForm
          classId={selectedClassId}
          onCreated={handleAssignmentCreated}
          onCancel={() => setShowForm(false)}
        />
      )}

      {selectedClassId && (
        <div className="mt-6">
          <h2 className="font-semibold mb-2 text-lg">Assignments for selected class</h2>
          {loadingAssignments ? (
            <div>Loading assignments...</div>
          ) : (
            <table className="min-w-full bg-white rounded-xl shadow">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="p-3 text-left">Title</th>
                  <th className="p-3 text-left">Due Date</th>
                  <th className="p-3 text-left">Resource</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.length === 0 ? (
                  <tr><td colSpan={4} className="text-gray-400 p-4 text-center">No assignments yet.</td></tr>
                ) : (
                  assignments.map(a => (
                    <tr key={a.id} className="border-b">
                      <td className="p-3">{a.title}</td>
                      <td className="p-3">{new Date(a.dueDate).toLocaleString()}</td>
                      <td className="p-3">
                        {a.resourceUrl
                          ? <a href={a.resourceUrl} target="_blank" rel="noopener" className="text-indigo-600 underline hover:text-indigo-800 transition">Download</a>
                          : <span className="text-gray-300">–</span>
                        }
                      </td>
                      <td className="p-3">
                        <button
                          className="text-indigo-600 hover:underline"
                          onClick={() => setViewAssignment(a)}
                        >
                          View Submissions
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {viewAssignment && (
        <AssignmentSubmissionsModal
          assignment={viewAssignment}
          onClose={() => setViewAssignment(null)}
        />
      )}
    </div>
  );
} 

// Submissions Modal
function AssignmentSubmissionsModal({ assignment, onClose }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/teachers/assignments/${assignment.id}/submissions`)
      .then(r => r.json())
      .then(data => setSubmissions(data.submissions || []))
      .finally(() => setLoading(false));
  }, [assignment.id]);

  function downloadAll() {
    window.open(`/api/teachers/assignments/${assignment.id}/submissions/zip`, '_blank');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl relative" onClick={e => e.stopPropagation()}>
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
          onClick={onClose}
          aria-label="Close"
          tabIndex={0}
        >×</button>
        <h2 className="text-lg font-semibold mb-3 text-indigo-800">{assignment.title} Submissions</h2>
        <button
          className="mb-4 px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 transition"
          onClick={downloadAll}
        >
          Download All as ZIP
        </button>
        {loading ? (
          <div>Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="text-gray-400 py-8 text-center">No submissions yet.</div>
        ) : (
          <table className="min-w-full text-center">
            <thead>
              <tr>
                <th className="p-2">Student</th>
                <th className="p-2">Submitted At</th>
                <th className="p-2">File</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map(sub => (
                <tr key={sub.id}>
                  <td className="p-2">{sub.student?.user?.name || sub.student?.name || '-'}</td>
                  <td className="p-2">{sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : '-'}</td>
                  <td className="p-2">
                    {sub.fileUrl
                      ? <a href={sub.fileUrl} download={sub.fileName || undefined} className="text-indigo-600 underline hover:text-indigo-800 transition">Download</a>
                      : <span className="text-gray-400">No file</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}