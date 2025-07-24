'use client';

import { useEffect, useState } from 'react';

export default function TeacherClassRosterPage() {
  const [teacherId, setTeacherId] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');

  // Get teacherId from auth (/api/auth/me), then fetch teacher by userId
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

  // Fetch students for a class
  async function openRoster(c) {
    setSelectedClass(c);
    setModalOpen(true);
    setLoadingStudents(true);
    setError('');
    try {
      const res = await fetch(`/api/classes/${c.id}/students`);
      const data = await res.json();
      if (res.ok) {
        setStudents(data.students || []);
      } else {
        setError(data.error || 'Failed to load students');
        setStudents([]);
      }
    } catch (e) {
      setError('Failed to load students');
      setStudents([]);
    }
    setLoadingStudents(false);
  }

  function closeModal() {
    setModalOpen(false);
    setSelectedClass(null);
    setStudents([]);
    setError('');
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Class Roster</h1>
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
                onClick={() => openRoster(c)}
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
                  View Roster
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {/* Roster Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={closeModal}>
          <div
            className="bg-white rounded-xl shadow-lg p-6 w-full max-w-xl max-h-[80vh] overflow-y-auto relative animate-fadeIn"
            onClick={e => e.stopPropagation()}
            tabIndex={0}
            aria-modal="true"
            role="dialog"
          >
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
              onClick={closeModal}
              aria-label="Close"
              tabIndex={0}
            >
              ×
            </button>
            <h2 className="text-lg font-semibold mb-3 text-indigo-800">
              {selectedClass?.name} Roster
            </h2>
            <div className="text-gray-500 mb-2">
              Room: {selectedClass?.room} <br />
              {selectedClass?.schedules && selectedClass.schedules.length > 0
                ? selectedClass.schedules.map(s =>
                  <div key={s.id}>
                    {s.term} - {s.weekday} {s.startTime}-{s.endTime}
                  </div>
                )
                : '-'}
            </div>
            {loadingStudents ? (
              <div>Loading students...</div>
            ) : students.length === 0 ? (
              <div className="text-gray-400 py-8 text-center">No students enrolled in this class.</div>
            ) : (
              <div className="overflow-x-auto max-h-96">
                <table className="min-w-full bg-white rounded-xl shadow">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700">
                      <th className="p-3 text-left">Name</th>
                      <th className="p-3 text-left">Email</th>
                      <th className="p-3 text-left">Contact Info</th>
                      <th className="p-3 text-left">Enrollment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id} className="border-b">
                        <td className="p-3">{s.name}</td>
                        <td className="p-3">{s.user?.email}</td>
                        <td className="p-3">{s.contactInfo}</td>
                        <td className="p-3">{s.enrollmentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(30px);}
              to { opacity: 1; transform: none;}
            }
            .animate-fadeIn { animation: fadeIn 0.16s ease; }
          `}</style>
        </div>
      )}
    </div>
  );
}