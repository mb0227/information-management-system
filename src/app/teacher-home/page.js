import {
  ClipboardDocumentCheckIcon, // Mark Attendance
  PencilSquareIcon,           // Post Assignments
  ChartBarSquareIcon,         // Manage Grades
  UsersIcon,                  // View Class Roster
  CalendarDaysIcon,           // View Schedule
  DocumentChartBarIcon,       // Generate Progress Reports
  UserGroupIcon,              // Link/Unlink Parents
} from '@heroicons/react/24/outline';

const features = [
  {
    title: 'Mark Attendance',
    icon: ClipboardDocumentCheckIcon,
    description: 'Record daily attendance for your classes.',
    href: '/teacher-home/attendance',
  },
  {
    title: 'Post Assignments',
    icon: PencilSquareIcon,
    description: 'Create and post new assignments for students.',
    href: '/teacher-home/assignments',
  },
  {
    title: 'Manage Grades',
    icon: ChartBarSquareIcon,
    description: 'Input and update student grades and assessments.',
    href: '/teacher-home/grades',
  },
  {
    title: 'View Class Roster',
    icon: UsersIcon,
    description: 'See all students enrolled in your classes.',
    href: '/teacher-home/class-roster',
  },
  {
    title: 'View Schedule',
    icon: CalendarDaysIcon,
    description: 'Review your teaching and class schedule.',
    href: '/teacher-home/schedule',
  },
  {
    title: 'Generate Progress Reports',
    icon: DocumentChartBarIcon,
    description: 'Generate and download progress reports for students.',
    href: '/teacher-home/progress-reports',
  },
];

export default function TeacherHomePage() {
  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900 mr-20">
        Welcome, Teacher!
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