'use client';

import { useState, useEffect, useRef } from 'react';
import { PDFExportButton } from './PDFReport'; 

export default function ProgressReportsDashboard() {
    const [teacher, setTeacher] = useState(null);
    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [students, setStudents] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState('');
    const reportRef = useRef();

    // Load teacher info and classes on mount
    useEffect(() => {
        async function fetchTeacherAndClasses() {
            setLoading(true);
            setError('');
            try {
                const meRes = await fetch('/api/auth/me');
                const me = await meRes.json();
                if (!me?.user?.id) throw new Error('Not authenticated.');
                const teacherRes = await fetch(`/api/teachers/user/${me.user.id}`);
                const teacherData = await teacherRes.json();
                if (!teacherData?.teacher?.id) throw new Error('Teacher profile not found.');
                setTeacher(teacherData.teacher);
                const classesRes = await fetch(`/api/teachers/${teacherData.teacher.id}/classes`);
                const classesData = await classesRes.json();
                setClasses(classesData.classes || []);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        }
        fetchTeacherAndClasses();
    }, []);

    // Load students when a class is selected
    useEffect(() => {
        if (!selectedClassId) {
            setStudents([]);
            setSelectedStudentId('');
            setReport(null);
            return;
        }
        setLoading(true);
        setError('');
        fetch(`/api/teachers/classes/${selectedClassId}/students`)
            .then(r => r.json())
            .then(data => {
                setStudents(data.students || []);
                setSelectedStudentId('');
                setReport(null);
            })
            .catch(() => setError('Could not load students for class.'))
            .finally(() => setLoading(false));
    }, [selectedClassId]);

    // Load report when a student is selected
    useEffect(() => {
        if (!selectedClassId || !selectedStudentId) {
            setReport(null);
            return;
        }
        setLoading(true);
        setError('');
        fetch(`/api/teachers/classes/${selectedClassId}/students/${selectedStudentId}/progress`)
            .then(r => r.json())
            .then(data => setReport(data))
            .catch(() => setError('Could not load progress report.'))
            .finally(() => setLoading(false));
    }, [selectedClassId, selectedStudentId]);

    // Export PDF
    async function handleExportPDF() {
        setExporting(true);
        try {
            const jsPDFModule = await import('jspdf');
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = jsPDFModule.jsPDF;

            const element = reportRef.current;
            if (!element) {
                alert("Report DOM not ready for export!");
                setExporting(false);
                return;
            }
            console.log('Exporting element:', element);

            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
            console.log('Canvas generated:', canvas);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: 'a4',
            });
            const pageWidth = pdf.internal.pageSize.getWidth();
            const imgWidth = pageWidth - 40;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 20, 20, imgWidth, imgHeight, undefined, 'FAST');
            pdf.save(
                `progress-report-${report.student.name.replace(/\s+/g, '_')}-${report.class.name.replace(/\s+/g, '_')}.pdf`
            );
        } catch (e) {
            console.log('PDF export error:', e);
            alert('Could not export PDF. Try again. ' + (e?.message || e));
        }
        setExporting(false);
    }

    return (
        <div className="max-w-3xl mx-auto p-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Progress Reports</h1>
            {error && <div className="text-red-600 mb-4">{error}</div>}

            {/* Class selection */}
            <div className="mb-4 flex gap-4 items-center">
                <label className="font-medium">Class:</label>
                <select
                    className="input input-bordered"
                    value={selectedClassId}
                    onChange={e => setSelectedClassId(e.target.value)}
                >
                    <option value="">-- Select a class --</option>
                    {classes.map(cls => (
                        <option key={cls.id} value={cls.id}>
                            {cls.name} ({cls.room})
                        </option>
                    ))}
                </select>
            </div>

            {/* Student selection */}
            {selectedClassId && (
                <div className="mb-4 flex gap-4 items-center">
                    <label className="font-medium">Student:</label>
                    <select
                        className="input input-bordered"
                        value={selectedStudentId}
                        onChange={e => setSelectedStudentId(e.target.value)}
                    >
                        <option value="">-- Select a student --</option>
                        {students.map(stu => (
                            <option key={stu.id} value={stu.id}>
                                {stu.name} ({stu.user.email})
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Loading spinner */}
            {loading && <div className="p-4">Loading...</div>}

            {/* Progress Report */}
            {report && (
                <div>
                    <div className="flex justify-end mb-2">
                        <PDFExportButton report={report} />
                    </div>
                    <div ref={reportRef} className="p-4 border rounded-lg shadow-sm">
                        <section className="mb-4">
                            <h2 className="font-semibold text-lg text-indigo-700 mb-2">Student Information</h2>
                            <div className="flex flex-col gap-1 text-gray-800">
                                <span><b>Name:</b> {report.student.name}</span>
                                <span><b>Email:</b> {report.student.email}</span>
                                <span><b>Status:</b> {report.student.enrollmentStatus}</span>
                            </div>
                        </section>
                        <section className="mb-4">
                            <h2 className="font-semibold text-lg text-indigo-700 mb-2">Course Information</h2>
                            <div className="flex flex-col gap-1 text-gray-800">
                                <span><b>Course:</b> {report.class.name}</span>
                                <span><b>Room:</b> {report.class.room}</span>
                                <span><b>Teacher:</b> {report.class.teacher} ({report.class.teacherEmail})</span>
                            </div>
                        </section>
                        <section className="mb-4">
                            <h2 className="font-semibold text-lg text-indigo-700 mb-2">Grade</h2>
                            <div className="flex flex-col gap-1 text-gray-800">
                                <span>
                                    <b>Current Grade:</b>{' '}
                                    <span className={`font-bold ${report.grade ? 'text-green-700' : 'text-gray-500'}`}>
                                        {report.grade || 'Not graded'}
                                    </span>
                                </span>
                                <span>
                                    <b>Last Updated:</b>{' '}
                                    {report.gradedAt ? new Date(report.gradedAt).toLocaleString() : '-'}
                                </span>
                            </div>
                        </section>
                        <section className="mb-4">
                            <h2 className="font-semibold text-lg text-indigo-700 mb-2">Attendance Summary</h2>
                            <div className="flex flex-col gap-1 text-gray-800">
                                <span>
                                    <b>Sessions Attended:</b> {report.attendance.present} / {report.attendance.total}
                                </span>
                                <span>
                                    <b>Attendance Percentage:</b> {report.attendance.percent}%
                                </span>
                            </div>
                        </section>
                        <section>
                            <h2 className="font-semibold text-lg text-indigo-700 mb-2">Assignments</h2>
                            <table className="min-w-full bg-white rounded-xl border">
                                <thead>
                                    <tr className="bg-gray-100 text-gray-700">
                                        <th className="p-2 text-left">Title</th>
                                        <th className="p-2 text-left">Due Date</th>
                                        <th className="p-2 text-left">Status</th>
                                        <th className="p-2 text-left">Submitted At</th>
                                        <th className="p-2 text-left">File</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.assignments.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-4 text-gray-400 text-center">
                                                No assignments for this course.
                                            </td>
                                        </tr>
                                    ) : (
                                        report.assignments.map(a => (
                                            <tr key={a.id} className="border-b">
                                                <td className="p-2">{a.title}</td>
                                                <td className="p-2">{new Date(a.dueDate).toLocaleDateString()}</td>
                                                <td className="p-2">
                                                    {a.submitted ? (
                                                        <span className="text-green-700 font-semibold">Submitted</span>
                                                    ) : (
                                                        <span className="text-red-500 font-semibold">Missing</span>
                                                    )}
                                                </td>
                                                <td className="p-2">
                                                    {a.submittedAt ? new Date(a.submittedAt).toLocaleString() : '-'}
                                                </td>
                                                <td className="p-2">
                                                    {a.fileUrl ? (
                                                        <a
                                                            href={a.fileUrl}
                                                            download={a.fileName || undefined}
                                                            className="text-indigo-600 underline hover:text-indigo-800 transition"
                                                        >
                                                            Download
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </section>
                    </div>
                </div>
            )}
        </div>
    );
}