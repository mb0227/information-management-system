import {
  ChartBarSquareIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import { MessageSquareIcon } from 'lucide-react';

const features = [
  {
    title: 'View Child\'s Grades',
    icon: ChartBarSquareIcon,
    description: 'View your child\'s grades.',
    href: '/parent-home/grades',
  },
  {
    title: 'View Attendance',
    icon: CalendarDaysIcon,
    description: 'View child attendance records.',
    href: '/parent-home/attendance',
  },
  {
    title: 'Communicate with Teacher',
    icon: MessageSquareIcon,
    description: 'Send and receive messages and updates to your child\'s teacher.',
    href: '/parent-home/messages',
  },
];

export default function ParentHomePage() {
  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900 mr-20">
        Welcome, Parent!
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