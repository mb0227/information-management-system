'use client';
import { PDFDownloadLink, Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

// Modern color palette
const palette = {
  primary: '#6366f1',
  accent: '#f59e42',
  bg: '#f8fafc',
  card: '#e0e7ff',
  text: '#312e81',
  risk: '#fbbf24',
  good: '#10b981',
  border: '#d1d5db',
};

const COLORS = [
  palette.primary, palette.accent, palette.good, palette.risk,
  '#0ea5e9', '#a3e635', '#f472b6', '#94a3b8'
];

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 12, fontFamily: 'Helvetica', backgroundColor: palette.bg },
  heading: { fontSize: 22, marginBottom: 12, color: palette.primary, fontWeight: 'bold', letterSpacing: 1 },
  cardsRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16, gap: 8 },
  statCard: {
    backgroundColor: palette.card, color: palette.text, borderRadius: 8, padding: 10,
    marginRight: 10, marginBottom: 8, minWidth: 120, minHeight: 55, alignItems: 'center'
  },
  statCardBig: { fontSize: 18, fontWeight: 'bold', color: palette.primary, marginBottom: 2 },
  statCardLabel: { fontSize: 11, color: '#444' },
  section: { marginBottom: 18 },
  sectionHeading: { fontWeight: 'bold', color: palette.primary, marginBottom: 6, fontSize: 13, letterSpacing: 0.5 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 4 },
  badge: {
    backgroundColor: palette.primary, color: '#fff', borderRadius: 12, paddingVertical: 2, paddingHorizontal: 8, marginRight: 6, marginBottom: 5, fontSize: 11
  },
  badgeRisk: {
    backgroundColor: palette.risk, color: '#fff', borderRadius: 12, paddingVertical: 2, paddingHorizontal: 8, marginRight: 6, marginBottom: 5, fontSize: 11
  },
  badgeGood: {
    backgroundColor: palette.good, color: '#fff', borderRadius: 12, paddingVertical: 2, paddingHorizontal: 8, marginRight: 6, marginBottom: 5, fontSize: 11
  },
  generated: { fontSize: 10, color: '#666', marginTop: 24, alignSelf: 'flex-end' },
  chartRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 8 },
});

// --- Chart Utilities ---

// Bar chart for PDF (horizontal bars)
function BarChartPDF({ data, labelKey, valueKey, colors, labelWidth = 70, barWidth = 110, barHeight = 11, valueFormat = v => v }) {
  const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
  return (
    <View style={{flexDirection: 'column', marginVertical: 10, gap: 3}}>
      {data.map((d, i) => (
        <View key={i} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 2}}>
          <Text style={{width: labelWidth, fontSize: 10, color: palette.text}}>{d[labelKey]}</Text>
          <View style={{height: barHeight, width: barWidth, backgroundColor: palette.card, borderRadius: 4, marginHorizontal: 6, position: 'relative'}}>
            <View style={{
              width: `${Math.max(8, (d[valueKey]/max)*barWidth)}px`,
              height: barHeight,
              backgroundColor: colors[i % colors.length],
              borderRadius: 4,
              position: 'absolute'
            }} />
          </View>
          <Text style={{fontSize: 10, color: '#444', minWidth: 18}}>{valueFormat(d[valueKey])}</Text>
        </View>
      ))}
    </View>
  );
}

// Pie chart for PDF (rectangles and %s)
function PieChartPDF({ data, labelKey, valueKey, colors, totalLabel }) {
  const total = data.reduce((acc, d) => acc + d[valueKey], 0) || 1;
  return (
    <View style={{flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10, gap: 4}}>
      {data.map((d, i) => (
        <View key={i} style={{
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: colors[i % colors.length],
          borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginRight: 6, marginBottom: 5
        }}>
          <Text style={{color: '#fff', fontSize: 10, minWidth: 24}}>{d[labelKey]}</Text>
          <Text style={{color: '#fff', fontSize: 10, marginLeft: 3}}>
            {((d[valueKey]/total)*100).toFixed(0)}%
          </Text>
        </View>
      ))}
      <Text style={{fontSize: 10, color: '#888', marginLeft: 6}}>{totalLabel}: {total}</Text>
    </View>
  );
}


// --- Chart Data Calculations ---

function computeGradeDist(classes) {
  const count = {};
  for (const cls of classes) {
    for (const enr of cls.enrollments) {
      for (const g of enr.student.grades) {
        count[g.value] = (count[g.value] || 0) + 1;
      }
    }
  }
  return Object.entries(count)
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([grade, cnt]) => ({ grade, count: cnt }));
}
function computeAttendanceDist(classes) {
  let buckets = { "90-100%": 0, "80-89%": 0, "70-79%": 0, "<70%": 0 };
  for (const cls of classes) {
    for (const enr of cls.enrollments) {
      const att = enr.student.attendance.filter(a => a.classId === cls.id);
      const present = att.filter(a => a.status === "Present").length;
      const total = att.length;
      const rate = total ? present / total : 1;
      if (rate >= 0.9) buckets["90-100%"]++;
      else if (rate >= 0.8) buckets["80-89%"]++;
      else if (rate >= 0.7) buckets["70-79%"]++;
      else buckets["<70%"]++;
    }
  }
  return Object.entries(buckets).map(([range, count]) => ({ range, count }));
}
function computeSubmissionDist(classes) {
  // Average submission rate per class
  return classes.map(cls => {
    let total = 0, submitted = 0;
    for (const enr of cls.enrollments) {
      for (const sub of enr.student.submissions) {
        if (sub.assignment.classId === cls.id) submitted++;
      }
      total += cls.assignments.length;
    }
    return {
      class: cls.name,
      submissionRate: total ? Math.round((submitted / total) * 100) : 0
    };
  }).sort((a, b) => b.submissionRate - a.submissionRate).slice(0, 10);
}

function computeClassSizeDist(classes) {
  // Pie chart of class size buckets (1-10, 11-20, 21-30, 31+)
  let buckets = { "1-10": 0, "11-20": 0, "21-30": 0, "31+": 0 };
  for (const cls of classes) {
    const size = cls.enrollments.length;
    if (size <= 10) buckets["1-10"]++;
    else if (size <= 20) buckets["11-20"]++;
    else if (size <= 30) buckets["21-30"]++;
    else buckets["31+"]++;
  }
  return Object.entries(buckets).map(([label, count]) => ({ label, count }));
}

function StatCard({ icon, label, value, highlight }) {
  return (
    <View style={[styles.statCard, highlight && { backgroundColor: palette.good }]}>
      <Text style={styles.statCardBig}>{icon} {value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
    </View>
  );
}

function Badge({ children, color = "primary" }) {
  return (
    <Text style={color === "good" ? styles.badgeGood : color === "risk" ? styles.badgeRisk : styles.badge}>{children}</Text>
  );
}

function AdminPDFDoc({ summary, classes }) {
  // Prepare data for charts
  const gradeDist = computeGradeDist(classes);
  const attendanceDist = computeAttendanceDist(classes);
  const submissionDist = computeSubmissionDist(classes);
  const classSizeDist = computeClassSizeDist(classes);

  return (
    <Document>
      <Page style={styles.page}>
        <Text style={styles.heading}>School Summary Report</Text>

        {/* Stat Widgets */}
        <View style={styles.cardsRow}>
          <StatCard label="Students" value={summary.totalStudents} />
          <StatCard label="Teachers" value={summary.totalTeachers} />
          <StatCard label="Classes" value={summary.totalClasses} />
          <StatCard label="Avg Attendance" value={summary.avgAttendance + "%"} />
          <StatCard label="Avg Grade" value={summary.avgGrade} />
        </View>

        {/* Charts row 1 */}
        <View style={styles.chartRow}>
          <View style={{flex: 1, minWidth: 170}}>
            <Text style={styles.sectionHeading}>Grade Distribution</Text>
            <BarChartPDF data={gradeDist} labelKey="grade" valueKey="count" colors={COLORS} />
          </View>
          <View style={{flex: 1, minWidth: 170}}>
            <Text style={styles.sectionHeading}>Attendance</Text>
            <BarChartPDF data={attendanceDist} labelKey="range" valueKey="count" colors={COLORS} />
          </View>
        </View>

        {/* Charts row 2 */}
        <View style={styles.chartRow}>
          <View style={{flex: 1, minWidth: 170}}>
            <Text style={styles.sectionHeading}>Submission Rate (Top Classes)</Text>
            <BarChartPDF data={submissionDist} labelKey="class" valueKey="submissionRate" colors={COLORS} valueFormat={v=>v+"%"} />
          </View>
          <View style={{flex: 1, minWidth: 170}}>
            <Text style={styles.sectionHeading}>Class Sizes</Text>
            <PieChartPDF data={classSizeDist} labelKey="label" valueKey="count" colors={COLORS} totalLabel="Classes" />
          </View>
        </View>


        {/* Top students badges */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Top Students</Text>
          <View style={styles.badgeRow}>
            {summary.topStudents.length
              ? summary.topStudents.map(s => (
                  <Badge key={s.name + s.class}>
                    {s.name} ({s.class}) {s.grade}
                  </Badge>
                ))
              : <Text style={{ color: "#888" }}>— None —</Text>
            }
          </View>
        </View>

        {/* At Risk badges */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Students at Risk</Text>
          <View style={styles.badgeRow}>
            {summary.studentsAtRisk.length
              ? summary.studentsAtRisk.slice(0, 10).map(r =>
                  <Badge color="risk" key={r.student.name + r.class.name}>
                    {r.student.name} ({r.class.name}) {(r.attendanceRate * 100).toFixed(1)}% {r.grade || "N/A"}
                  </Badge>
                )
              : <Text style={{ color: "#888" }}>— None —</Text>
            }
            {summary.studentsAtRisk.length > 10 && (
              <Text style={{ color: "#888", marginLeft: 8 }}>+{summary.studentsAtRisk.length - 10} more</Text>
            )}
          </View>
        </View>

        <Text style={styles.generated}>Generated: {new Date(summary.generatedAt).toLocaleString()}</Text>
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