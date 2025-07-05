'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import TeacherForm from '@/app/components/TeacherForm';

export default function EditTeacherPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/teachers/${id}`);
      const data = await res.json();
      if (res.ok) {
        setInitial({
          name: data.teacher.name,
          contactInfo: data.teacher.contactInfo,
          email: data.teacher.user.email,
          password: ''
        });
      }
      setLoading(false);
    }
    if (id) load();
  }, [id]);

  async function updateTeacher(form, setError) {
    const res = await fetch(`/api/teachers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) router.push('/admin-home/teachers');
    else setError((await res.json()).error || 'Failed to update');
  }

  if (loading || !initial)
    return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-xl font-bold mb-6 text-gray-900">Edit Teacher</h1>
      <TeacherForm
        initial={initial}
        isEdit
        onSubmit={updateTeacher}
      />
    </div>
  );
}