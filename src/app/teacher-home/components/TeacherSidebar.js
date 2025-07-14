'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ClipboardDocumentCheckIcon, 
  PencilSquareIcon,           
  ChartBarSquareIcon,         
  UsersIcon,                  
  CalendarDaysIcon,           
  DocumentChartBarIcon,       
  UserGroupIcon,              
  Bars3Icon,                  
  XMarkIcon,                  
  HomeIcon,           
  AcademicCapIcon,        
  ArrowLeftOnRectangleIcon,   
} from '@heroicons/react/24/outline';

const navItems = [
  { label: 'Teacher Home', href: '/teacher-home', icon: HomeIcon },
  { label: 'Mark Attendance', href: '/teacher-home/attendance', icon: ClipboardDocumentCheckIcon },
  { label: 'Post Assignments', href: '/teacher-home/assignments', icon: PencilSquareIcon },
  { label: 'Manage Grades', href: '/teacher-home/grades', icon: ChartBarSquareIcon },
  { label: 'View Class Roster', href: '/teacher-home/class-roster', icon: UsersIcon },
  { label: 'View Schedule', href: '/teacher-home/schedule', icon: CalendarDaysIcon },
  { label: 'Generate Progress Reports', href: '/teacher-home/progress-reports', icon: DocumentChartBarIcon },
  { label: 'Link/Unlink Parents', href: '/teacher-home/parents', icon: UserGroupIcon },
];

export default function TeacherSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Log out handler
  const handleLogout = async (e) => {
    e.preventDefault();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  return (
    <>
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

        <Link href="/teacher-home">
          <div className="px-6 py-6 border-b border-gray-200 flex items-center cursor-pointer">
            <AcademicCapIcon className="h-8 w-8 text-indigo-600 mr-2" />
            <h2 className="text-xl font-bold text-indigo-700 tracking-tight">
              Information Management System
            </h2>
          </div>
        </Link>

        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-2">
            {navItems.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={`
                    flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-colors
                    ${
                      pathname === href
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-700 hover:bg-indigo-50'
                    }
                  `}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  {label}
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

      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}