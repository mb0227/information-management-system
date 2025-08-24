'use client';

import { useEffect, useState } from 'react';

function normalizeDateTime(dateTime) {
  if (!dateTime) return '';
  // Handles both Date or string with ms
  let d = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  if (isNaN(d)) return '';
  // Get 'YYYY-MM-DDTHH:mm:ssZ'
  return d.toISOString().replace('.000', '');
}

export default function TeacherAttendancePage() {
  const [teacherId, setTeacherId] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');
  const [schedule, setSchedule] = useState([]);

  // Fetch teacher info and classes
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

        const resSchedule = await fetch(`/api/teachers/${teacherData.teacher.id}/schedule`);
        const scheduleData = await resSchedule.json();
        setSchedule(scheduleData.schedule || []);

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

  // Fetch attendance for a given class, date, and time (if set)
    async function fetchAttendanceForSlot(c, d, t) {
    let url = `/api/classes/${c.id}/attendance`;
    if (t) {
      url += `?dateTime=${d}T${t}:00Z`;
    } else if (d) {
      url += `?date=${d}`;
    }
    const resA = await fetch(url);
    const attData = await resA.json();
    const attendanceMap = {};
    (attData.attendance || []).forEach(a => {
      // Normalize dateTime so keys match
      const key = `${a.studentId}_${normalizeDateTime(a.dateTime)}`;
      attendanceMap[key] = a.status;
    });
    setAttendance(attendanceMap);
  }

  function getAttendanceKey(studentId) {
    if (!time) return null;
    // Must match backend normalization
    return `${studentId}_${date}T${time}:00Z`;
  }

  // Open modal and fetch students + attendance for the date (no time yet)
  async function openAttendanceModal(c) {
    setSelectedClass(c);
    setModalOpen(true);
    setLoadingStudents(true);
    setError('');
    try {
      const res = await fetch(`/api/classes/${c.id}/students`);
      const data = await res.json();
      setStudents(data.students || []);
      // Fetch attendance for the date only (time not picked yet)
      await fetchAttendanceForSlot(c, date, "");
    } catch (e) {
      setError('Failed to load students or attendance');
      setStudents([]);
      setAttendance({});
    }
    setLoadingStudents(false);
  }

  // When modal is open and date or time changes, fetch attendance for the new slot
  useEffect(() => {
    if (modalOpen && selectedClass) {
      fetchAttendanceForSlot(selectedClass, date, time);
    }
    // eslint-disable-next-line
  }, [date, time, modalOpen, selectedClass]);

  function closeModal() {
    setModalOpen(false);
    setSelectedClass(null);
    setStudents([]);
    setAttendance({});
    setTime('');
    setError('');
  }

  function getAttendanceKey(studentId) {
    if (!time) return null;
    return `${studentId}_${date}T${time}:00Z`;
  }

  async function handleMark(studentId, status) {
    if (!time) {
      setError('Please select a time slot.');
      return;
    }
    setError('');
    const classId = selectedClass.id;
    const isoString = `${date}T${time}:00Z`;
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, classId, dateTime: isoString, status })
    });
    // Refetch after marking so UI updates (don't setAttendance directly)
    await fetchAttendanceForSlot(selectedClass, date, time);
  }

  async function handleUnmark(studentId) {
    if (!time) {
      setError('Please select a time slot.');
      return;
    }
    setError('');
    const classId = selectedClass.id;
    const isoString = `${date}T${time}:00Z`;
    await fetch('/api/attendance', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, classId, dateTime: isoString })
    });
    // Refetch after unmarking so UI updates
    await fetchAttendanceForSlot(selectedClass, date, time);
  }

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
                    {c.schedules && c.schedules.length > 0
                      ? c.schedules.map(s =>
                        <div key={s.id}>
                          {s.term} - {s.weekday} {s.startTime}-{s.endTime}
                        </div>
                      )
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
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={closeModal}
              aria-label="Close"
              tabIndex={0}
            >
              ×
            </button>

            <h2 className="text-xl font-bold mb-2 text-indigo-800">
              {selectedClass?.name} Attendance
            </h2>
            <div className="text-gray-600 mb-4 text-sm">
              Room: {selectedClass?.room}
            </div>

            {/* Date & Time Picker */}
            <div className="mb-4 flex items-center gap-3 flex-wrap">
              <label className="font-medium text-sm">Date:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border rounded px-3 py-1 text-sm"
              />

              <label className="font-medium text-sm">Time:</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="border rounded px-3 py-1 text-sm"
              >
                <option value="">Select Time</option>
                {selectedClass?.schedules?.map((s) => (
                  <option key={s.id} value={s.startTime}>
                    {s.startTime} - {s.endTime}
                  </option>
                ))}
              </select>
            </div>

            {/* Students Table */}
            <div className="flex-grow max-h-[350px] overflow-y-auto pr-2">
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
                          {getAttendanceKey(s.id) && attendance[getAttendanceKey(s.id)] ? (
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${attendance[getAttendanceKey(s.id)] === 'Present'
                                ? 'bg-green-100 text-green-700'
                                : attendance[getAttendanceKey(s.id)] === 'Absent'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-yellow-100 text-yellow-700'
                                }`}
                            >
                              {attendance[getAttendanceKey(s.id)]}
                            </span>
                          ) : (
                            <span className="text-gray-400">Unmarked</span>
                          )}
                        </td>
                        <td className="p-2 flex flex-wrap gap-2">
                          <button
                            className={`${!time ? 'bg-gray-300 text-gray-500 border-gray-200 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600 text-white'} px-3 py-1 rounded text-xs font-medium`}
                            disabled={attendance[getAttendanceKey(s.id)] === 'Present' || !time}
                            onClick={() => handleMark(s.id, 'Present')}
                          >
                            Present
                          </button>
                          <button
                            className={`${!time ? 'bg-gray-300 text-gray-500 border-gray-200 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600 text-white'} px-3 py-1 rounded text-xs font-medium`}
                            disabled={attendance[getAttendanceKey(s.id)] === 'Absent' || !time}
                            onClick={() => handleMark(s.id, 'Absent')}
                          >
                            Absent
                          </button>
                          <button
                            className={`${!time ? 'bg-gray-300 text-gray-500 border-gray-200 cursor-not-allowed' : 'bg-gray-500 hover:bg-gray-600 text-white'} px-3 py-1 rounded text-xs font-medium`}
                            disabled={!attendance[getAttendanceKey(s.id)] || !time}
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