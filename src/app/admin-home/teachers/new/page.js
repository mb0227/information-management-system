'use client';
import { useRouter } from 'next/navigation';
import TeacherForm from '@/app/components/TeacherForm';

export default function AddTeacherPage() {
  const router = useRouter();
  async function addTeacher(form, setError) {
    const res = await fetch('/api/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) router.push('/admin-home/teachers');
    else setError((await res.json()).error || 'Failed to add');
  }
  return (
    <div>
      <h1 className="text-xl font-bold mb-6 text-gray-900">Add Teacher</h1>
      <TeacherForm onSubmit={addTeacher} />
    </div>
  );
}