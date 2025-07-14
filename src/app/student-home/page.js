'use client';

import {
  BookOpenIcon,
  PencilSquareIcon,
  AcademicCapIcon,
  CalendarDaysIcon,
  MegaphoneIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    title: 'Enroll Course',
    icon: BookOpenIcon,
    description: 'View and enroll in available courses. See your current enrollments and attendance.',
    href: '/student-home/enroll',
  },
  {
    title: 'Submit Assignments',
    icon: PencilSquareIcon,
    description: 'Submit your assignments for your enrolled courses.',
    href: '/student-home/assignments',
  },
  {
    title: 'DMC (View Grades)',
    icon: AcademicCapIcon,
    description: 'View your grades and academic performance.',
    href: '/student-home/dmc',
  },
  {
    title: 'Schedule',
    icon: CalendarDaysIcon,
    description: 'See your class schedule.',
    href: '/student-home/schedule',
  },
  {
    title: 'Announcements',
    icon: MegaphoneIcon,
    description: 'Read important announcements for your courses.',
    href: '/student-home/announcements',
  },
];

export default function StudentHomePage() {
  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900 mr-20">
        Welcome, Student!
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {features.map(({ title, icon: Icon, description, href }) => (
          <a
            key={title}
            href={href}
            className="bg-white rounded-xl p-6 shadow group hover:shadow-lg transition flex flex-col gap-3 border border-gray-100 hover:border-indigo-200"
          >
            <div className="flex items-center gap-3">
              <Icon className="h-8 w-8 text-indigo-600 group-hover:text-indigo-800 transition" />
              <span className="font-semibold text-lg text-indigo-800">{title}</span>
            </div>
            <div className="text-gray-500 text-sm">{description}</div>
            <span className="mt-auto text-indigo-700 font-medium group-hover:underline">Go to {title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}