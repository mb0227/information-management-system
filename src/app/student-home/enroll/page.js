'use client';

import { useEffect, useState } from 'react';

export default function EnrollCoursePage() {
  const [studentId, setStudentId] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState({});
  const [enrolling, setEnrolling] = useState(false);
  const [unenrolling, setUnenrolling] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const resUser = await fetch('/api/auth/me');
        const userData = await resUser.json();
        if (!userData?.user?.id) return setError('Not authenticated');
        const resStudent = await fetch(`/api/students/user/${userData.user.id}`);
        const studentData = await resStudent.json();
        if (!studentData?.student?.id) return setError('Student not found');
        setStudentId(studentData.student.id);

        // Get enrollments
        const resEnroll = await fetch(`/api/students/${studentData.student.id}/enrollments`);
        const enrollData = await resEnroll.json();
        setEnrollments(enrollData.enrollments || []);

        // Get all classes
        const resClasses = await fetch('/api/classes');
        const classData = await resClasses.json();
        setClasses(classData.classes || []);

        // Get attendance stats
        const resAtt = await fetch(`/api/students/${studentData.student.id}/class-attendance`);
        const attData = await resAtt.json();
        // Map of classId -> stats
        const attMap = {};
        if (attData.attendance) {
          attData.attendance.forEach(a => {
            attMap[a.classId] = a;
          });
        }
        setAttendanceStats(attMap);
      } catch (e) {
        setError('Failed to load data');
      }
    }
    fetchData();
  }, []);

  // Unenroll from a class
  async function handleUnenroll(enrollmentId) {
    if (!studentId) return;
    setUnenrolling(enrollmentId);
    setError('');
    setSuccess('');
    const res = await fetch(`/api/enrollments/${enrollmentId}`, { method: 'DELETE' });
    if (res.ok) {
      setSuccess('Unenrolled successfully!');
      // Refetch enrollments & attendance
      const resEnroll = await fetch(`/api/students/${studentId}/enrollments`);
      const enrollData = await resEnroll.json();
      setEnrollments(enrollData.enrollments || []);
      const resAtt = await fetch(`/api/students/${studentId}/class-attendance`);
      const attData = await resAtt.json();
      const attMap = {};
      if (attData.attendance) {
        attData.attendance.forEach(a => {
          attMap[a.classId] = a;
        });
      }
      setAttendanceStats(attMap);
    } else {
      const d = await res.json();
      setError(d.error || 'Failed to unenroll');
    }
    setUnenrolling(null);
    setTimeout(() => setSuccess(''), 2000);
  }

  // Classes not yet enrolled
  const availableClasses = classes.filter(
    c => !enrollments.some(e => e.classId === c.id)
  ).filter(
    c => {
      if (!search) return true;
      const searchString = `${c.name} ${c.teacher?.name} ${c.room} ${c.schedule?.term} ${c.schedule?.weekday}`.toLowerCase();
      return searchString.includes(search.toLowerCase());
    }
  );

  async function handleEnroll(classId) {
    if (!studentId) return;
    setEnrolling(classId);
    setError('');
    setSuccess('');
    const res = await fetch('/api/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, classId })
    });
    if (res.ok) {
      setSuccess('Enrolled successfully!');
      // Refetch enrollments & attendance
      const resEnroll = await fetch(`/api/students/${studentId}/enrollments`);
      const enrollData = await resEnroll.json();
      setEnrollments(enrollData.enrollments || []);
      const resAtt = await fetch(`/api/students/${studentId}/class-attendance`);
      const attData = await resAtt.json();
      const attMap = {};
      if (attData.attendance) {
        attData.attendance.forEach(a => {
          attMap[a.classId] = a;
        });
      }
      setAttendanceStats(attMap);
    } else {
      const d = await res.json();
      setError(d.error || 'Failed to enroll');
    }
    setEnrolling(false);
    setTimeout(() => setSuccess(''), 2000);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Enroll in a Course</h1>
      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 text-red-700 font-medium w-full text-center shadow-sm border border-red-200">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 rounded bg-green-50 text-green-700 font-medium w-full text-center shadow-sm border border-green-200">
          {success}
        </div>
      )}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-indigo-800 mb-3">Your Enrolled Classes</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-xl shadow">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-3 text-left">Class</th>
                <th className="p-3 text-left">Teacher</th>
                <th className="p-3 text-left">Room</th>
                <th className="p-3 text-left">Schedule</th>
                <th className="p-3 text-left">Attendance Marked</th>
                <th className="p-3 text-left">Your Presents</th>
                <th className="p-3 text-left"></th>
              </tr>
            </thead>
            <tbody>
              {enrollments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-gray-400">No enrollments yet.</td>
                </tr>
              ) : (
                enrollments.map(e => (
                  <tr key={e.id} className="border-b">
                    <td className="p-3">{e.class?.name}</td>
                    <td className="p-3">{e.class?.teacher?.name}</td>
                    <td className="p-3">{e.class?.room}</td>
                    <td className="p-3">
                      {e.class?.schedule
                        ? `${e.class.schedule.term} - ${e.class.schedule.weekday} ${e.class.schedule.startTime}-${e.class.schedule.endTime}`
                        : '-'}
                    </td>
                    <td className="p-3">
                      <span className="inline-block px-2 py-1 rounded bg-blue-100 text-blue-800 font-semibold">
                        {attendanceStats[e.classId]?.totalMarked ?? "-"}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`inline-block px-2 py-1 rounded font-semibold ${
                        attendanceStats[e.classId]?.studentPresent > 0
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {attendanceStats[e.classId]?.studentPresent ?? "-"}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
                        disabled={unenrolling === e.id}
                        onClick={() => handleUnenroll(e.id)}
                      >
                        {unenrolling === e.id ? 'Unenrolling...' : 'Unenroll'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-indigo-800 mb-3">Available Classes</h2>
        <input
          className="input input-bordered mb-4 w-full max-w-md"
          placeholder="Search classes by name, teacher, room, term, or weekday..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-xl shadow">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-3 text-left">Class</th>
                <th className="p-3 text-left">Teacher</th>
                <th className="p-3 text-left">Room</th>
                <th className="p-3 text-left">Schedule</th>
                <th className="p-3 text-left"></th>
              </tr>
            </thead>
            <tbody>
              {availableClasses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-400">No available classes to enroll.</td>
                </tr>
              ) : (
                availableClasses.map(c => (
                  <tr key={c.id} className="border-b">
                    <td className="p-3">{c.name}</td>
                    <td className="p-3">{c.teacher?.name}</td>
                    <td className="p-3">{c.room}</td>
                    <td className="p-3">
                      {c.schedule
                        ? `${c.schedule.term} - ${c.schedule.weekday} ${c.schedule.startTime}-${c.schedule.endTime}`
                        : '-'}
                    </td>
                    <td className="p-3">
                      <button
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
                        disabled={!!enrolling}
                        onClick={() => handleEnroll(c.id)}
                      >
                        {enrolling === c.id ? 'Enrolling...' : 'Enroll'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}