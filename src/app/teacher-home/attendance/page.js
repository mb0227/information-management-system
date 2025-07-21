'use client';

import { useEffect, useState } from 'react';

export default function TeacherAttendancePage() {
  const [teacherId, setTeacherId] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const resUser = await fetch('/api/auth/me');
        const userData = await resUser.json();
        if (!userData?.user?.id) return setError('Not authenticated');
        if (userData.user.role.toLowerCase() !== 'teacher') return setError('Not a teacher');
        const resTeacher = await fetch(`/api/teachers/user/${userData.user.id}`);
        const teacherData = await resTeacher.json();
        if (!teacherData?.teacher?.id) return setError('Teacher profile not found');
        setTeacherId(teacherData.teacher.id);

        // Fetch classes for this teacher
        const resClasses = await fetch(`/api/teachers/${teacherData.teacher.id}/classes`);
        const classData = await resClasses.json();
        setClasses(classData.classes || []);
      } catch (e) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Fetch students and attendance for a class/date
  async function openAttendanceModal(c) {
    setSelectedClass(c);
    setModalOpen(true);
    setLoadingStudents(true);
    setError('');
    try {
      // Get enrolled students
      const res = await fetch(`/api/classes/${c.id}/students`);
      const data = await res.json();
      setStudents(data.students || []);
      // Get attendance for this class/date
      const resA = await fetch(`/api/classes/${c.id}/attendance?date=${date}`);
      const attData = await resA.json();
      // Build a mapping: studentId -> status
      const attendanceMap = {};
      (attData.attendance || []).forEach(a => {
        attendanceMap[a.studentId] = a.status;
      });
      setAttendance(attendanceMap);
    } catch (e) {
      setError('Failed to load students or attendance');
      setStudents([]);
      setAttendance({});
    }
    setLoadingStudents(false);
  }

  function closeModal() {
    setModalOpen(false);
    setSelectedClass(null);
    setStudents([]);
    setAttendance({});
    setError('');
  }

  // Mark/Unmark attendance handlers
  async function handleMark(studentId, status) {
    const classId = selectedClass.id;
    setAttendance(a => ({ ...a, [studentId]: status }));
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, classId, date, status })
    });
  }

  async function handleUnmark(studentId) {
    const classId = selectedClass.id;
    setAttendance(a => {
      const copy = { ...a };
      delete copy[studentId];
      return copy;
    });
    await fetch('/api/attendance', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, classId, date })
    });
  }

  // Update attendance if date changes and modal is open
  useEffect(() => {
    if (modalOpen && selectedClass) {
      openAttendanceModal(selectedClass);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Mark Attendance</h1>
      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 text-red-700 font-medium w-full text-center shadow-sm border border-red-200">
          {error}
        </div>
      )}
      {loading ? (
        <div>Loading classes...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {classes.length === 0 ? (
            <div className="col-span-full text-gray-500">You have no classes assigned.</div>
          ) : (
            classes.map((c) => (
              <button
                key={c.id}
                onClick={() => openAttendanceModal(c)}
                className="bg-white rounded-xl p-6 shadow group hover:shadow-lg transition flex flex-col gap-3 border border-gray-100 hover:border-indigo-200"
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-lg text-indigo-800">{c.name}</span>
                </div>
                <div className="text-gray-500 text-sm">
                  <span>Room: {c.room}</span><br />
                  <span>
                    {c.schedule
                      ? `${c.schedule.term} - ${c.schedule.weekday} ${c.schedule.startTime}-${c.schedule.endTime}`
                      : '-'}
                  </span>
                </div>
                <span className="mt-auto text-indigo-700 font-medium group-hover:underline">
                  Mark Attendance
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {/* Attendance Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-hidden relative animate-fadeIn flex flex-col"
            onClick={(e) => e.stopPropagation()}
            tabIndex={0}
            aria-modal="true"
            role="dialog"
          >
            {/* Close Button */}
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={closeModal}
              aria-label="Close"
              tabIndex={0}
            >
              ×
            </button>

            {/* Modal Header */}
            <h2 className="text-xl font-bold mb-2 text-indigo-800">
              {selectedClass?.name} Attendance
            </h2>
            <div className="text-gray-600 mb-4 text-sm">
              Room: {selectedClass?.room} <br />
              {selectedClass?.schedule
                ? `${selectedClass.schedule.term} - ${selectedClass.schedule.weekday} ${selectedClass.schedule.startTime}-${selectedClass.schedule.endTime}`
                : '-'}
            </div>

            {/* Date Picker */}
            <div className="mb-4 flex items-center gap-3">
              <label className="font-medium text-sm">Date:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border rounded px-3 py-1 text-sm"
              />
            </div>

            {/* Content */}
            <div className="flex-grow overflow-y-auto pr-2">
              {loadingStudents ? (
                <div>Loading students...</div>
              ) : students.length === 0 ? (
                <div className="text-gray-400 py-8 text-center">No students enrolled in this class.</div>
              ) : (
                <table className="min-w-full bg-white rounded-lg shadow text-sm">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 text-left">
                      <th className="p-2">Name</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id} className="border-b last:border-0">
                        <td className="p-2">{s.name}</td>
                        <td className="p-2">
                          {attendance[s.id] ? (
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${attendance[s.id] === 'Present'
                                  ? 'bg-green-100 text-green-700'
                                  : attendance[s.id] === 'Absent'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-yellow-100 text-yellow-700'
                                }`}
                            >
                              {attendance[s.id]}
                            </span>
                          ) : (
                            <span className="text-gray-400">Unmarked</span>
                          )}
                        </td>
                        <td className="p-2 flex flex-wrap gap-2">
                          <button
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-xs font-medium"
                            disabled={attendance[s.id] === 'Present'}
                            onClick={() => handleMark(s.id, 'Present')}
                          >
                            Present
                          </button>
                          <button
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium"
                            disabled={attendance[s.id] === 'Absent'}
                            onClick={() => handleMark(s.id, 'Absent')}
                          >
                            Absent
                          </button>
                          <button
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-xs font-medium"
                            disabled={attendance[s.id] === 'Excused'}
                            onClick={() => handleMark(s.id, 'Excused')}
                          >
                            Excused
                          </button>
                          <button
                            className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs font-medium"
                            disabled={!attendance[s.id]}
                            onClick={() => handleUnmark(s.id)}
                          >
                            Unmark
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px);}
          to { opacity: 1; transform: none;}
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease; }
      `}</style>
          </div>
        </div>
      )}

    </div>
  );
}