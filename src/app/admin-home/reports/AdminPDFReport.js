'use client';
import { PDFDownloadLink, Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 12, fontFamily: 'Helvetica' },
  heading: { fontSize: 20, marginBottom: 10, color: '#312e81', fontWeight: 'bold' },
  section: { marginBottom: 14 },
  statRow: { flexDirection: 'row', marginBottom: 2 },
  statLabel: { width: 200, fontWeight: 'bold' },
  listItem: { marginLeft: 12, marginBottom: 2 },
  table: { marginTop: 8, borderWidth: 1, borderColor: '#ccc', borderStyle: 'solid' },
  tableRow: { flexDirection: 'row' },
  tableCell: { padding: 4, borderRightWidth: 1, borderColor: '#ccc', minWidth: 70 },
  tableHeader: { backgroundColor: '#e0e7ff', fontWeight: 'bold' },
});

function AdminPDFDoc({ summary, classes }) {
  return (
    <Document>
      <Page style={styles.page}>
        <Text style={styles.heading}>School Summary Report</Text>
        <View style={styles.section}>
          <View style={styles.statRow}><Text style={styles.statLabel}>Total Students:</Text><Text>{summary.totalStudents}</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Total Teachers:</Text><Text>{summary.totalTeachers}</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Total Classes:</Text><Text>{summary.totalClasses}</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Avg Attendance:</Text><Text>{summary.avgAttendance}%</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Avg Grade:</Text><Text>{summary.avgGrade}</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Avg Assignment Submission:</Text><Text>{summary.avgSubmissionRate}%</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Best Class:</Text><Text>{summary.bestClass ? `${summary.bestClass.name} (${summary.bestClass.avg})` : "-"}</Text></View>
          <View style={styles.statRow}><Text style={styles.statLabel}>Worst Class:</Text><Text>{summary.worstClass ? `${summary.worstClass.name} (${summary.worstClass.avg})` : "-"}</Text></View>
        </View>
        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold', marginBottom: 2 }}>Top Students:</Text>
          {summary.topStudents.length ? summary.topStudents.map(s =>
            <Text key={s.name + s.class} style={styles.listItem}>• {s.name} ({s.class}) - Grade: {s.grade}</Text>
          ) : <Text style={styles.listItem}>None</Text>}
        </View>
        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold', marginBottom: 2 }}>Perfect Attendance:</Text>
          {summary.perfectAttendance.length ? summary.perfectAttendance.map(s =>
            <Text key={s.name + s.class} style={styles.listItem}>• {s.name} ({s.class})</Text>
          ) : <Text style={styles.listItem}>None</Text>}
        </View>
        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold', marginBottom: 2 }}>Students at Risk:</Text>
          {summary.studentsAtRisk.length ? summary.studentsAtRisk.map(r =>
            <Text key={r.student.name + r.class.name} style={styles.listItem}>• {r.student.name} ({r.class.name}) - Attendance: {(r.attendanceRate*100).toFixed(1)}%, Grade: {r.grade || "N/A"}</Text>
          ) : <Text style={styles.listItem}>None</Text>}
        </View>
        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Class Details</Text>
          {classes.map(cls => (
            <View key={cls.id} style={{ marginBottom: 6 }}>
              <Text style={{ fontWeight: 'bold' }}>{cls.name} (Teacher: {cls.teacher.name})</Text>
              {cls.enrollments.length ? cls.enrollments.map(enr =>
                <Text key={enr.student.id} style={{ marginLeft: 10 }}>
                  - {enr.student.name} | Email: {enr.student.user.email} | Grade: {enr.student.grades.find(g => g.classId === cls.id)?.value || "-"} | Attendance: {enr.student.attendance.filter(a => a.classId === cls.id).length}
                </Text>
              ) : <Text style={{ marginLeft: 10 }}>No students enrolled.</Text>}
            </View>
          ))}
        </View>
        <Text style={{ fontSize: 10, color: '#666', marginTop: 24 }}>Generated: {new Date(summary.generatedAt).toLocaleString()}</Text>
      </Page>
    </Document>
  );
}

export function AdminPDFExportButton({ summary, classes }) {
  if (!summary || !classes) return null;
  return (
    <PDFDownloadLink
      document={<AdminPDFDoc summary={summary} classes={classes} />}
      fileName={`school-summary-report.pdf`}
      className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 shadow transition"
    >
      {({ loading }) => loading ? 'Preparing PDF...' : 'Export PDF'}
    </PDFDownloadLink>
  );
}