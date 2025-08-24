'use client';
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts';
import { AdminPDFExportButton } from './AdminPDFReport';

const COLORS = ['#6366f1', '#10b981', '#f59e42', '#ef4444', '#eab308', '#d946ef', '#0ea5e9', '#a3e635'];

// Stat widgets (icon + big number)
function StatCard({ title, value, icon, highlight }) {
    return (
        <div className={`flex flex-col items-center p-4 rounded-lg shadow ${highlight ? 'bg-yellow-100' : 'bg-white'} hover:bg-indigo-50`}>
            {icon && <span className="mb-1 text-3xl">{icon}</span>}
            <span className="text-2xl font-bold">{value}</span>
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

    // --- Data for Graphs ---
    // Grade Distribution Pie
    const gradeDist = (() => {
        if (!report) return [];
        const count = {};
        for (const g of report.summary.topStudents) {
            count[g.grade] = (count[g.grade] || 0) + 1;
        }
        for (const c of report.classes) {
            for (const enr of c.enrollments) {
                for (const g of enr.student.grades) {
                    count[g.value] = (count[g.value] || 0) + 1;
                }
            }
        }
        return Object.entries(count).map(([grade, cnt]) => ({ grade, count: cnt }));
    })();

    // Attendance Chart
    const attendanceDist = (() => {
        if (!report) return [];
        let buckets = { "90-100%": 0, "80-89%": 0, "70-79%": 0, "<70%": 0 };
        for (const risk of report.summary.studentsAtRisk) {
            if (risk.attendanceRate >= 0.9) buckets["90-100%"]++;
            else if (risk.attendanceRate >= 0.8) buckets["80-89%"]++;
            else if (risk.attendanceRate >= 0.7) buckets["70-79%"]++;
            else buckets["<70%"]++;
        }
        return Object.entries(buckets).map(([range, count]) => ({ range, count }));
    })();

    // Submission Rate (Bar per class)
    const submissionPerClass = (() => {
        if (!report) return [];
        return report.classes.map(cls => {
            let total = 0, submitted = 0;
            for (const enr of cls.enrollments) {
                for (const sub of enr.student.submissions) {
                    if (report.classes.some(c => c.id === sub.assignment.classId))
                        submitted++;
                }
                total += cls.assignments.length;
            }
            return {
                class: cls.name,
                submissionRate: total ? Math.round((submitted / total) * 100) : 0
            };
        });
    })();

    return (
        <div className="max-w-6xl mx-auto p-8">
            <h1 className="text-3xl font-bold mb-6 text-indigo-700">📊 School Reports</h1>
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
                <div className="space-y-10">
                    {/* Stat Widgets */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        <StatCard title="Students" value={report.summary.totalStudents} icon="👨‍🎓" />
                        <StatCard title="Teachers" value={report.summary.totalTeachers} icon="👩‍🏫" />
                        <StatCard title="Classes" value={report.summary.totalClasses} icon="🏫" />
                        <StatCard title="Avg Attendance" value={report.summary.avgAttendance + "%"} icon="📅" />
                        <StatCard title="Avg Grade" value={report.summary.avgGrade} icon="📝" />
                        <StatCard title="Avg Assignment Submission" value={report.summary.avgSubmissionRate + "%"} icon="📄" />
                        <StatCard title="Best Class" value={report.summary.bestClass ? `${report.summary.bestClass.name}` : "-"} icon="🏆" highlight />
                        <StatCard title="Worst Class" value={report.summary.worstClass ? `${report.summary.worstClass.name}` : "-"} icon="⚠️" />
                    </div>

                    {/* Grade Distribution Pie */}
                    <div className="bg-white rounded-lg shadow-lg p-4">
                        <div className="font-semibold text-lg mb-4 text-indigo-700">Grade Distribution</div>
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie data={gradeDist} dataKey="count" nameKey="grade" cx="50%" cy="50%" outerRadius={80}>
                                    {gradeDist.map((e, i) => (
                                        <Cell key={e.grade} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Legend />
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Attendance Distribution Bar */}
                    <div className="bg-white rounded-lg shadow-lg p-4">
                        <div className="font-semibold text-lg mb-4 text-indigo-700">At-Risk Students Attendance</div>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={attendanceDist}>
                                <XAxis dataKey="range" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#6366f1" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Submission Rate Bar */}
                    <div className="bg-white rounded-lg shadow-lg p-4">
                        <div className="font-semibold text-lg mb-4 text-indigo-700">Assignment Submission Rate (per class)</div>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={submissionPerClass.slice(0, 12)}>
                                <XAxis dataKey="class" angle={-30} textAnchor="end" height={80} interval={0} />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Bar dataKey="submissionRate" fill="#10b981" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Best/Worst Class Cards */}
                    <div className="flex flex-wrap gap-6 justify-center">
                        <div className="bg-indigo-100 rounded-lg shadow-md p-6 w-60 flex flex-col items-center">
                            <span className="text-4xl mb-2">🏆</span>
                            <div className="font-bold text-lg text-indigo-900">Best Class</div>
                            <div className="text-indigo-700">{report.summary.bestClass?.name}</div>
                            <div className="text-2xl font-bold">{report.summary.bestClass?.avg}</div>
                        </div>
                        <div className="bg-yellow-100 rounded-lg shadow-md p-6 w-60 flex flex-col items-center">
                            <span className="text-4xl mb-2">⚠️</span>
                            <div className="font-bold text-lg text-yellow-900">Worst Class</div>
                            <div className="text-yellow-700">{report.summary.worstClass?.name}</div>
                            <div className="text-2xl font-bold">{report.summary.worstClass?.avg}</div>
                        </div>
                    </div>

                    {/* Top Students Badges */}
                    <div className="bg-indigo-50 rounded-lg p-4 flex flex-wrap gap-3">
                        <div className="font-semibold text-lg mb-3 text-indigo-800 w-full">Top Students</div>
                        {report.summary.topStudents.map(s => (
                            <span key={s.name + s.class} className="inline-flex items-center px-4 py-2 bg-indigo-200 text-indigo-900 rounded-full shadow text-base font-medium">
                                {s.name} <span className="ml-2 bg-white rounded px-2">{s.grade}</span> <span className="ml-2 text-xs text-indigo-700">({s.class})</span>
                            </span>
                        ))}
                    </div>
                    
                    {/* At Risk Students */}
                    <div className="bg-yellow-50 rounded-lg p-4">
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
                            <div className="flex flex-wrap gap-2 mt-3">
                                {report.summary.studentsAtRisk.map(r => (
                                    <span key={r.student.name + r.class.name} className="inline-flex items-center bg-yellow-200 rounded-full px-4 py-2 text-yellow-900 font-medium">
                                        {r.student.name} <span className="ml-2 text-xs text-yellow-700">({r.class.name})</span>
                                        <span className="ml-2 bg-white rounded px-2">{r.grade || "N/A"}</span>
                                        <span className="ml-2 text-xs">{(r.attendanceRate * 100).toFixed(1)}%</span>
                                    </span>
                                ))}
                                {report.summary.studentsAtRisk.length === 0 && <span>No students at risk</span>}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
