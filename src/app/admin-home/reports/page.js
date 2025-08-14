'use client';
import { useEffect, useState } from "react";
import { AdminPDFExportButton } from './AdminPDFReport';

function StatCard({ title, value, icon, highlight }) {
    return (
        <div className={`flex flex-col items-center p-4 rounded-lg shadow transition ${highlight ? 'bg-yellow-100' : 'bg-white'} hover:bg-indigo-50`}>
            {icon && <span className="mb-1 text-3xl">{icon}</span>}
            <span className="text-xl font-bold">{value}</span>
            <span className="text-gray-600">{title}</span>
        </div>
    );
}

export default function AdminReportsPage() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedClass, setSelectedClass] = useState('');
    const [classes, setClasses] = useState([]);
    const [error, setError] = useState('');
    const [showRisk, setShowRisk] = useState(false);

    useEffect(() => {
        fetch('/api/classes')
            .then(r => r.json())
            .then(data => setClasses(data.classes || []));
    }, []);

    async function fetchReport() {
        setLoading(true);
        setError('');
        try {
            let url = "/api/admin/reports";
            if (selectedClass) url += `?classId=${selectedClass}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error("Failed to load report");
            setReport(await res.json());
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    function handleDownloadCSV() {
        if (!report) return;
    }

    return (
        <div className="max-w-6xl mx-auto p-8">
            <h1 className="text-3xl font-bold mb-6 text-indigo-700">📊 Admin: School Reports</h1>
            <div className="flex gap-4 items-center mb-6">
                <label className="font-medium">Filter by class:</label>
                <select className="input input-bordered" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                    <option value="">All Classes</option>
                    {classes.map(cls => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                    ))}
                </select>
                <button
                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 shadow transition"
                    onClick={fetchReport}
                    disabled={loading}
                >
                    {loading ? "Generating..." : "Generate Report"}
                </button>
                {report && (
                    <AdminPDFExportButton summary={report.summary} classes={report.classes} />
                )}
            </div>
            {error && <div className="text-red-600 mb-2">{error}</div>}
            {report && (
                <>
                    {/* Advanced Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Students" value={report.summary.totalStudents} icon="👨‍🎓" />
                        <StatCard title="Teachers" value={report.summary.totalTeachers} icon="👩‍🏫" />
                        <StatCard title="Classes" value={report.summary.totalClasses} icon="🏫" />
                        <StatCard title="Avg Attendance" value={report.summary.avgAttendance + "%"} icon="📅" />
                        <StatCard title="Avg Grade" value={report.summary.avgGrade} icon="📝" />
                        <StatCard title="Avg Assignment Submission" value={report.summary.avgSubmissionRate + "%"} icon="📄" />
                        <StatCard title="Best Class" value={report.summary.bestClass ? `${report.summary.bestClass.name} (${report.summary.bestClass.avg})` : "-"} icon="🏆" highlight />
                        <StatCard title="Worst Class" value={report.summary.worstClass ? `${report.summary.worstClass.name} (${report.summary.worstClass.avg})` : "-"} icon="⚠️" />
                    </div>
                    {/* Top students */}
                    <div className="mb-6 bg-indigo-50 rounded-lg p-4">
                        <div className="font-semibold text-lg mb-2 text-indigo-800">Top Performing Students</div>
                        <ul className="list-disc ml-6 text-indigo-900">
                            {report.summary.topStudents.length === 0 && <li>No data</li>}
                            {report.summary.topStudents.map(s => (
                                <li key={s.name + s.class}>{s.name} ({s.class}) - Grade: {s.grade}</li>
                            ))}
                        </ul>
                    </div>
                    {/* Perfect attendance */}
                    <div className="mb-6 bg-green-50 rounded-lg p-4">
                        <div className="font-semibold text-lg mb-2 text-green-800">Perfect Attendance</div>
                        <ul className="list-disc ml-6 text-green-900">
                            {report.summary.perfectAttendance.length === 0 && <li>No data</li>}
                            {report.summary.perfectAttendance.map(s => (
                                <li key={s.name + s.class}>{s.name} ({s.class})</li>
                            ))}
                        </ul>
                    </div>
                    {/* At risk */}
                    <div className="mb-6 bg-yellow-50 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                            <div className="font-semibold text-lg text-yellow-800">
                                Students at Risk <span className="ml-2 text-xs bg-yellow-100 rounded px-2">{report.summary.studentsAtRisk.length}</span>
                            </div>
                            <button
                                className="text-sm text-yellow-900 underline hover:text-yellow-700 transition"
                                onClick={() => setShowRisk(!showRisk)}
                            >{showRisk ? "Hide" : "Show"}</button>
                        </div>
                        {showRisk && (
                            <ul className="list-disc ml-6 text-yellow-900">
                                {report.summary.studentsAtRisk.length === 0 && <li>None</li>}
                                {report.summary.studentsAtRisk.map(r => (
                                    <li key={r.student.name + r.class.name}>
                                        {r.student.name} ({r.class.name}) - Attendance: {(r.attendanceRate * 100).toFixed(1)}%, Grade: {r.grade || "N/A"}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {/* Table */}
                    <div className="overflow-x-auto shadow rounded-xl border">
                        <table className="min-w-full bg-white rounded-xl border text-center">
                            <thead>
                                <tr>
                                    <th className="p-2">Class</th>
                                    <th className="p-2">Teacher</th>
                                    <th className="p-2">Student</th>
                                    <th className="p-2">Email</th>
                                    <th className="p-2">Grade(s)</th>
                                    <th className="p-2">Attendance</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.classes.flatMap(cls =>
                                    cls.enrollments.map(enr => (
                                        <tr key={`${cls.id}-${enr.student.id}`} className="hover:bg-indigo-50 transition">
                                            <td className="p-2">{cls.name}</td>
                                            <td className="p-2">{cls.teacher.name}</td>
                                            <td className="p-2">{enr.student.name}</td>
                                            <td className="p-2">{enr.student.user.email}</td>
                                            <td className="p-2">
                                                {enr.student.grades.map(g => g.value).join("; ")}
                                            </td>
                                            <td className="p-2">{enr.student.attendance.length}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}