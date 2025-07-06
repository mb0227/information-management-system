'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import StudentForm from '@/app/components/StudentForm';

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/students/${id}`);
      const data = await res.json();
      if (res.ok) {
        setInitial({
          name: data.student.name,
          contactInfo: data.student.contactInfo,
          enrollmentStatus: data.student.enrollmentStatus,
          email: data.student.user.email,
          password: ''
        });
      }
      setLoading(false);
    }
    if (id) load();
  }, [id]);

  async function updateStudent(form, setError) {
    const res = await fetch(`/api/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) router.push('/admin-home/students');
    else setError((await res.json()).error || 'Failed to update');
  }

  if (loading || !initial)
    return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-xl font-bold mb-6 text-gray-900">Edit Student</h1>
      <StudentForm
        initial={initial}
        isEdit
        onSubmit={updateStudent}
      />
    </div>
  );
}