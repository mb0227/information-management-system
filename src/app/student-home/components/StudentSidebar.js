'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  BookOpenIcon,
  PencilSquareIcon,
  AcademicCapIcon,
  CalendarDaysIcon,
  MegaphoneIcon,
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon,
  HomeIcon,
  ArrowLeftOnRectangleIcon,
} from '@heroicons/react/24/outline';

const navItems = [
  { label: 'Student Home', href: '/student-home', icon: HomeIcon },
  { label: 'Enroll Course', href: '/student-home/enroll', icon: BookOpenIcon },
  { label: 'Submit Assignments', href: '/student-home/assignments', icon: PencilSquareIcon },
  { label: 'DMC (View Grades)', href: '/student-home/dmc', icon: AcademicCapIcon },
  { label: 'Schedule', href: '/student-home/schedule', icon: CalendarDaysIcon },
  { label: 'Announcements', href: '/student-home/announcements', icon: MegaphoneIcon },
  { label: 'Profile', href: '/student-home/profile', icon: UserCircleIcon },
];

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

export default function StudentSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [latestAnnouncement, setLatestAnnouncement] = useState(null);
  const [hasUnread, setHasUnread] = useState(false);
  const [studentId, setStudentId] = useState(0);
  const [loadingReadStatus, setLoadingReadStatus] = useState(true);

  useEffect(() => {
    fetchStudentId().then(id => setStudentId(id));
  }, []);

  // Fetch latest announcement, then check read status
  useEffect(() => {
    let latest = null;
    fetch('/api/announcements')
      .then(r => r.json())
      .then(data => {
        if (data.announcements && data.announcements.length > 0) {
          latest = data.announcements[0];
          setLatestAnnouncement(latest);
        }
      });
  }, []);

  useEffect(() => {
    // Only try to check read status if we have both IDs
    if (!studentId || !latestAnnouncement) return;
    setLoadingReadStatus(true);
    fetch(`/api/students/announcements/read/${studentId}`)
      .then(r => r.json())
      .then(data => {
        const readIds = new Set(data.readIds || []);
        setHasUnread(!readIds.has(latestAnnouncement.id));
        setLoadingReadStatus(false);
      });
  }, [studentId, latestAnnouncement]);

  // const hasUnread = latestAnnouncement && !readIds.has(latestAnnouncement.id);

  const handleLogout = async (e) => {
    e.preventDefault();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="md:hidden fixed top-4 left-4 z-40 bg-white rounded-lg p-2 shadow-md border border-gray-200"
        onClick={() => setOpen(true)}
        aria-label="Open sidebar"
      >
        <Bars3Icon className="h-6 w-6 text-indigo-700" />
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-30 h-full w-64 bg-white border-r border-gray-200 shadow-sm
          flex flex-col transition-transform
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static md:block
        `}
      >
        {/* Close button on mobile */}
        <div className="md:hidden flex justify-end p-4">
          <button onClick={() => setOpen(false)} aria-label="Close sidebar">
            <XMarkIcon className="h-6 w-6 text-gray-700" />
          </button>
        </div>

        <Link href="/student-home">
          <div className="px-6 py-6 border-b border-gray-200 flex items-center cursor-pointer">
            <AcademicCapIcon className="h-8 w-8 text-indigo-600 mr-2" />
            <h2 className="text-xl font-bold text-indigo-700 tracking-tight">
              Information Management System
            </h2>
          </div>
        </Link>

        {/* Announcement preview - only if there are unread */}
        {latestAnnouncement && hasUnread && !loadingReadStatus && (
          <div className="mx-4 mt-4 mb-2 bg-gradient-to-br from-indigo-400/20 to-indigo-100/60 border-l-4 border-indigo-600 rounded-lg shadow-sm p-3 animate-fade-in">
            <div className="flex items-center gap-2 mb-1">
              <MegaphoneIcon className="h-5 w-5 text-indigo-700" />
              <span className="font-semibold text-indigo-800 text-sm">Announcement</span>
              <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full animate-pulse shadow">
                NEW
              </span>
            </div>
            <div className="font-bold text-indigo-900 truncate" title={latestAnnouncement.title}>
              {latestAnnouncement.title}
            </div>
            <div className="text-xs text-gray-600 truncate" title={latestAnnouncement.body}>
              {latestAnnouncement.body.slice(0, 60)}{latestAnnouncement.body.length > 60 && '...'}
            </div>
            <Link
              href="/student-home/announcements"
              className="inline-block text-xs mt-2 text-indigo-700 hover:text-indigo-900 underline"
              onClick={() => setOpen(false)}
            >
              View all announcements &rarr;
            </Link>
          </div>
        )}


        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-2">
            {navItems.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={`
                    flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-colors relative
                    ${pathname === href
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-700 hover:bg-indigo-50'
                    }
                  `}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                  {/* Show "NEW" badge on Announcements nav item if there is a new/unread announcement */}
                  {label === 'Announcements' && hasUnread && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full animate-pulse shadow">
                      NEW
                    </span>
                  )}
                </Link>
              </li>
            ))}
            <li>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2 rounded-lg font-medium text-gray-700 hover:bg-indigo-50 w-full transition-colors mt-6"
              >
                <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                Log Out
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}