'use client';

import { useEffect, useState } from 'react';
import { MegaphoneIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

// Helper to fetch studentId from current user session
async function fetchStudentId() {
  try {
    const resUser = await fetch('/api/auth/me');
    const userData = await resUser.json();
    if (!userData?.user?.id) return 0;
    const resStudent = await fetch(`/api/students/user/${userData.user.id}`);
    const studentData = await resStudent.json();
    if (!studentData?.student?.id) return 0;
    return studentData.student.id;
  } catch {
    return 0;
  }
}

export default function StudentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(0);
  const [readIds, setReadIds] = useState(new Set());
  const [marking, setMarking] = useState(false);

  // Fetch student ID on mount (async)
  useEffect(() => {
    fetchStudentId().then(id => setStudentId(id));
  }, []);

  // Fetch all announcements
  useEffect(() => {
    fetch('/api/announcements')
      .then(r => r.json())
      .then(data => setAnnouncements(data.announcements || []))
      .finally(() => setLoading(false));
  }, []);

  // Fetch read announcements for this student, only after studentId is set
  useEffect(() => {
    if (!studentId) return;
    fetch(`/api/students/announcements/read/${studentId}`)
      .then(r => r.json())
      .then(data => setReadIds(new Set(data.readIds || [])));
  }, [studentId]);

  // Handler: Mark as read
  async function markAsRead(announcementId) {
    if (!studentId) return;
    setMarking(true);
    await fetch('/api/students/announcements/read', {
      method: 'POST',
      body: JSON.stringify({ announcementId, studentId }),
      headers: { 'Content-Type': 'application/json' }
    });
    setReadIds(new Set([...Array.from(readIds), announcementId]));
    setMarking(false);
  }

  // Handler: Mark all as read
  async function markAllAsRead() {
    if (!studentId) return;
    setMarking(true);
    await Promise.all(
      announcements
        .filter(a => !readIds.has(a.id))
        .map(a =>
          fetch('/api/students/announcements/read', {
            method: 'POST',
            body: JSON.stringify({ announcementId: a.id, studentId }),
            headers: { 'Content-Type': 'application/json' }
          })
        )
    );
    setReadIds(new Set(announcements.map(a => a.id)));
    setMarking(false);
  }

  return (
    <div className="max-w-2xl mx-auto p-6 max-h-[620px] overflow-y-auto">
      <div className="flex items-center gap-2 mb-4">
        <MegaphoneIcon className="h-7 w-7 text-indigo-600" />
        <h1 className="text-2xl font-bold text-indigo-700">Announcements</h1>
        {announcements.length > 0 && readIds.size < announcements.length && (
          <button
            className="ml-auto px-3 py-1 text-xs rounded bg-green-600 text-white font-medium shadow hover:bg-green-700 transition disabled:opacity-60"
            onClick={markAllAsRead}
            disabled={marking}
          >
            <CheckCircleIcon className="inline-block h-4 w-4 mr-1 mb-0.5" />
            Mark all as read
          </button>
        )}
      </div>
      {loading && (
        <div className="text-gray-600">Loading announcements...</div>
      )}
      {!loading && announcements.length === 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 px-4 py-4 rounded shadow">
          No announcements yet. Please check back later!
        </div>
      )}
      <div className="space-y-6">
        {announcements.map(a => {
          const isRead = readIds.has(a.id);
          return (
            <div
              key={a.id}
              className={`
                group border-l-4 rounded-lg shadow transition p-4
                ${isRead
                  ? 'bg-gray-50 border-gray-400 opacity-70'
                  : 'bg-gradient-to-br from-indigo-50/80 to-white border-indigo-600'
                }
                hover:shadow-lg
              `}
            >
              <div className="flex items-center gap-2 mb-1">
                <MegaphoneIcon className="h-5 w-5 text-indigo-700" />
                <span className="font-semibold text-indigo-800 text-sm">
                  {new Date(a.createdAt).toLocaleString()}
                </span>
                {!isRead && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full animate-pulse shadow">
                    NEW
                  </span>
                )}
                {isRead && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-green-600 text-white rounded-full shadow">
                    Read
                  </span>
                )}
              </div>
              <div className={`font-bold text-lg text-indigo-900 group-hover:underline ${isRead ? "line-through" : ""}`}>
                {a.title}
              </div>
              <div className="text-gray-800 mt-1 whitespace-pre-line">{a.body}</div>
              {!isRead && (
                <button
                  className="mt-2 text-xs px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-800 transition"
                  onClick={() => markAsRead(a.id)}
                  disabled={marking}
                >
                  Mark as read
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}