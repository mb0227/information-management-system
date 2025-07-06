'use client';
import { useRouter } from 'next/navigation';
import StudentForm from '@/app/components/StudentForm';

export default function AddStudentPage() {
  const router = useRouter();
  async function addStudent(form, setError) {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) router.push('/admin-home/students');
    else setError((await res.json()).error || 'Failed to add');
  }
  return (
    <div>
      <h1 className="text-xl font-bold mb-6 text-gray-900">Add Student</h1>
      <StudentForm onSubmit={addStudent} />
    </div>
  );
}