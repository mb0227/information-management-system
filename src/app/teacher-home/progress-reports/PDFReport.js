'use client';
import { PDFDownloadLink, Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 12, fontFamily: 'Helvetica' },
  section: { marginBottom: 16 },
  heading: { fontSize: 16, marginBottom: 8, color: '#312e81', fontWeight: 'bold' },
  row: { flexDirection: 'row', marginBottom: 2 },
  label: { width: 120, fontWeight: 'bold' },
  table: { marginTop: 8, borderWidth: 1, borderColor: '#ccc', borderStyle: 'solid' },
  tableRow: { flexDirection: 'row' },
  tableCell: { padding: 6, borderRightWidth: 1, borderColor: '#ccc', minWidth: 80 },
  tableHeader: { backgroundColor: '#e0e7ff', fontWeight: 'bold' },
});

function PDFReportDoc({ report }) {
  return (
    <Document>
      <Page style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.heading}>Student Information</Text>
          <View style={styles.row}><Text style={styles.label}>Name:</Text><Text>{report.student.name}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Email:</Text><Text>{report.student.email}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Status:</Text><Text>{report.student.enrollmentStatus}</Text></View>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Course Information</Text>
          <View style={styles.row}><Text style={styles.label}>Course:</Text><Text>{report.class.name}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Room:</Text><Text>{report.class.room}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Teacher:</Text><Text>{report.class.teacher} ({report.class.teacherEmail})</Text></View>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Grade</Text>
          <View style={styles.row}><Text style={styles.label}>Current Grade:</Text><Text>{report.grade || 'Not graded'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Last Updated:</Text><Text>{report.gradedAt ? new Date(report.gradedAt).toLocaleString() : '-'}</Text></View>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Attendance Summary</Text>
          <View style={styles.row}><Text style={styles.label}>Sessions Attended:</Text><Text>{report.attendance.present} / {report.attendance.total}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Attendance Percentage:</Text><Text>{report.attendance.percent}%</Text></View>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Assignments</Text>
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.tableCell}>Title</Text>
              <Text style={styles.tableCell}>Due Date</Text>
              <Text style={styles.tableCell}>Status</Text>
              <Text style={styles.tableCell}>Submitted At</Text>
              <Text style={styles.tableCell}>File</Text>
            </View>
            {report.assignments.map(a => (
              <View style={styles.tableRow} key={a.id}>
                <Text style={styles.tableCell}>{a.title}</Text>
                <Text style={styles.tableCell}>{new Date(a.dueDate).toLocaleDateString()}</Text>
                <Text style={styles.tableCell}>{a.submitted ? "Submitted" : "Missing"}</Text>
                <Text style={styles.tableCell}>{a.submittedAt ? new Date(a.submittedAt).toLocaleString() : '-'}</Text>
                <Text style={styles.tableCell}>{a.fileUrl ? "Yes" : "-"}</Text>
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}

export function PDFExportButton({ report }) {
  if (!report) return null;
  return (
    <PDFDownloadLink
      document={<PDFReportDoc report={report} />}
      fileName={`progress-report-${report.student.name.replace(/\s+/g, '_')}-${report.class.name.replace(/\s+/g, '_')}.pdf`}
      className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 shadow transition"
    >
      {({ loading }) => loading ? 'Preparing PDF...' : 'Export as PDF'}
    </PDFDownloadLink>
  );
}