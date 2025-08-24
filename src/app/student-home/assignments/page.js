'use client';

import { useEffect, useState, useRef } from 'react';

export default function StudentAssignmentsPage() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [userId, setUserId] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const uploadRefs = useRef({});

  useEffect(() => {
    async function fetchStudent() {
      setLoading(true);
      setError('');
      try {
        const resUser = await fetch('/api/auth/me');
        const userData = await resUser.json();
        if (!userData?.user?.id) return setError('Not authenticated.');
        setUserId(userData.user.id);
        if (userData.user.role.toLowerCase() !== 'student') return setError('Not a student.');
        const resStudent = await fetch(`/api/students/user/${userData.user.id}`);
        const studentData = await resStudent.json();
        if (!studentData?.student?.id) return setError('Student profile not found.');
        setStudentId(studentData.student.id);

        const resEnrolled = await fetch(`/api/students/${studentData.student.id}/classes`);
        const enrolledData = await resEnrolled.json();
        setClasses(enrolledData.classes || []);
      } catch (e) {
        setError('Failed to load your data.');
      } finally {
        setLoading(false);
      }
    }
    fetchStudent();
  }, []);

  useEffect(() => {
    if (!selectedClassId) {
      setAssignments([]);
      return;
    }
    setLoading(true);
    setError('');
    fetch(`/api/students/classes/${selectedClassId}/assignments?studentId=${studentId}`)
      .then(r => r.json())
      .then(data => setAssignments(data.assignments || []))
      .catch(() => setError('Failed to load assignments.'))
      .finally(() => setLoading(false));
  }, [selectedClassId, studentId]);

  async function handleUpload(assignmentId, dueDate) {
    setError('');
    setSuccessMsg('');

    const now = new Date();
    const due = new Date(dueDate);
    if (now > due) {
      setError('Cannot upload. Due date has passed.');
      return;
    }

    if (!studentId) {
      setError('Student not found.');
      return;
    }

    const fileInput = uploadRefs.current[assignmentId];
    if (!fileInput?.files?.[0]) {
      setError('Please choose a file before uploading.');
      fileInput?.focus();
      return;
    }

    setUploading(prev => ({ ...prev, [assignmentId]: true }));
    const file = fileInput.files[0];
    const form = new FormData();
    form.append('file', file);
    form.append('studentId', studentId);

    const res = await fetch(`/api/students/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: form
    });

    if (res.ok) {
      fetch(`/api/students/classes/${selectedClassId}/assignments?studentId=${studentId}`)
        .then(r => r.json())
        .then(data => setAssignments(data.assignments || []));
      setSuccessMsg('Uploaded!');
      setTimeout(() => setSuccessMsg(''), 2000);
    } else {
      setError('Failed to upload');
    }

    setUploading(prev => ({ ...prev, [assignmentId]: false }));
    fileInput.value = '';
  }

  function FileInput({ assignmentId }) {
    const [fileName, setFileName] = useState('');
    return (
      <label className="inline-flex items-center gap-2 cursor-pointer bg-gray-100 hover:bg-indigo-100 border border-gray-300 hover:border-indigo-400 transition px-3 py-1 rounded text-sm font-medium relative">
        <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{fileName || "Choose File"}</span>
        <input
          type="file"
          ref={el => uploadRefs.current[assignmentId] = el}
          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
          onChange={e => setFileName(e.target.files?.[0]?.name || '')}
        />
      </label>
    );
  }

  function ErrorPopup({ error, clearError }) {
    if (!error) return null;

    return (
      <>
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white border border-red-300 shadow-lg rounded-lg p-4 w-80 text-center relative">
            <h2 className="text-lg font-semibold text-red-600 mb-2">Error</h2>
            <p className="text-sm text-gray-700 mb-4">{error}</p>
            <button
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded text-sm"
              onClick={clearError}
            >
              Close
            </button>
          </div>
        </div>
        <div className="fixed inset-0 bg-black opacity-40 z-40"></div>
      </>
    );
  }

  if (loading) return <div>Loading assignments...</div>;

  if (!classes.length) return <div className="text-gray-500">You are not enrolled in any classes.</div>;

  return (
    <div>
<ErrorPopup error={error} clearError={() => setError('')} />

      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Assignments</h1>

      <div className="flex gap-4 items-center mb-4">
        <label htmlFor="class-select" className="font-medium text-gray-700">Class:</label>
        <select
          id="class-select"
          className="input input-bordered py-2 px-3 rounded border border-gray-300 focus:ring-2 focus:ring-indigo-300"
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
      </div>

      {successMsg && (
        <div className="mb-4 p-3 rounded bg-green-50 text-green-700 font-medium w-full text-center shadow-sm border border-green-200">
          {successMsg}
        </div>
      )}

      {selectedClassId && (
        <table className="min-w-full max-h-[650px] overflow-y-auto bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-left">Due Date</th>
              <th className="p-3 text-left">Resource</th>
              <th className="p-3 text-left">My Submission</th>
            </tr>
          </thead>
          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-gray-400 p-4 text-center">No assignments for this class.</td>
              </tr>
            ) : (
              assignments.map(a => {
                const dueDate = new Date(a.dueDate);
                const now = new Date();
                const pastDue = now > dueDate;

                return (
                  <tr key={a.id} className="border-b">
                    <td className="p-3">{a.title}</td>
                    <td className="p-3">{dueDate.toLocaleString()}</td>
                    <td className="p-3">
                      {a.resourceUrl
                        ? <a href={a.resourceUrl} target="_blank" rel="noopener" className="text-indigo-600 underline hover:text-indigo-800 transition">Download</a>
                        : <span className="text-gray-300">–</span>
                      }
                    </td>
                    <td className="p-3">
                      {a.mySubmission && a.mySubmission.fileUrl ? (
                        <div className="mb-2">
                          <a
                            href={a.mySubmission.fileUrl}
                            download={a.mySubmission.fileName || undefined}
                            className="text-indigo-600 underline hover:text-indigo-800 transition"
                          >
                            Download
                          </a>
                          <div className="text-xs text-gray-500">({new Date(a.mySubmission.submittedAt).toLocaleString()})</div>
                          <div className="mt-1 text-xs">Re-upload:</div>
                        </div>
                      ) : <div className="text-gray-400 mb-2">No submission yet</div>}
                      <div className="flex gap-2 items-center">
                        <FileInput assignmentId={a.id} />
                        <button
                          className={`px-3 py-1 rounded text-sm font-medium transition ${uploading[a.id] || pastDue
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg'
                            }`}
                          onClick={() => !pastDue && handleUpload(a.id, a.dueDate)}
                          type="button"
                          disabled={uploading[a.id] || pastDue}
                        >
                          {pastDue
                            ? "Closed"
                            : (a.mySubmission
                              ? (uploading[a.id] ? "Re-uploading..." : "Re-upload")
                              : (uploading[a.id] ? "Uploading..." : "Upload"))
                          }
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
