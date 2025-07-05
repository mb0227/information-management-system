import {
  AcademicCapIcon,
  UsersIcon,
  CalendarDaysIcon,
  BuildingLibraryIcon,
  MegaphoneIcon,
  DocumentChartBarIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    title: 'Manage Teachers',
    icon: AcademicCapIcon,
    description: 'Add, edit, and manage teacher profiles and assignments.',
    href: '/admin-home/teachers',
  },
  {
    title: 'Manage Students',
    icon: UsersIcon,
    description: 'View, enroll, and update student records.',
    href: '/admin-home/students',
  },
  {
    title: 'Manage Schedules',
    icon: CalendarDaysIcon,
    description: 'Create and update school and class schedules.',
    href: '/admin-home/schedules',
  },
  {
    title: 'Manage Classes',
    icon: BuildingLibraryIcon,
    description: 'Organize class data and classroom assignments.',
    href: '/admin-home/classes',
  },
  {
    title: 'Post Announcements',
    icon: MegaphoneIcon,
    description: 'Send updates to teachers, students, and parents.',
    href: '/admin-home/announcements',
  },
  {
    title: 'Generate Reports',
    icon: DocumentChartBarIcon,
    description: 'View and download academic and attendance reports.',
    href: '/admin-home/reports',
  },
];

export default function AdminHomePage() {
  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900 mr-20">
        Welcome to the Information Management System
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