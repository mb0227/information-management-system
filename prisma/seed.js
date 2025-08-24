import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth.js';

const prisma = new PrismaClient();

const studentNames = [
  "Bilal", "Ali Hamza", "Ali Anwar", "Usman", "Esa", "Danyal", "Shoaib", "Abdullah", "Bakar", "Awais",
  "Hamza", "Hassan", "Umar", "Saad", "Fahad", "Ahmed", "Tariq", "Imran", "Shahzad", "Muneeb",
  "Adnan", "Arsalan", "Owais", "Nabeel", "Asad", "Nouman", "Kamran", "Zeeshan", "Haris", "Kashif",
  "Irfan", "Zubair", "Salman", "Jawad", "Faizan", "Farhan", "Sameer", "Taimoor", "Junaid", "Moiz",
  "Rizwan", "Omar", "Basit", "Raza", "Yasir", "Mujtaba", "Waleed", "Talha", "Sarmad", "Suleman",
  "Shahid", "Shafiq", "Shamim", "Munawar", "Shabbir", "Farooq", "Qasim", "Rameez", "Wasim", "Naseem",
  "Adeel", "Abbas", "Khalil", "Junaid", "Iqbal", "Latif", "Shaukat", "Hanif", "Rauf", "Nasir", "Aziz"
];

const teacherNames = [
  "Nazeef", "Noman", "Waseem", "Aatif", "Faraz", "Altaf", "Amjad", "Aslam", "Javed", "Khalid",
  "Rashid", "Zahid", "Tahir", "Nadeem", "Mazhar", "Iftikhar", "Waqar", "Shahid", "Shafiq", "Shamim",
  "Munawar", "Shabbir", "Junaid", "Usama", "Ubaid", "Asad", "Rameez", "Imtiaz", "Bashir", "Riaz"
];

const parentNames = [
  "Yaseen", "Arif", "Sajid", "Riaz", "Munir", "Latif", "Shaukat", "Iqbal", "Hanif", "Rauf", "Nasir", "Aziz", "Sabir",
  "Faheem", "Abdul Qadir", "Masood", "Asghar", "Anwar", "Qasim", "Abdul Hameed", "Saeed", "Jalal", "Abid", "Qadeer"
];

const subjects = [
  "Data Structures & Algorithms", "Computer Networks", "Database Systems", "Operating Systems",
  "Artificial Intelligence", "Software Engineering", "Web Development", "Mobile Computing",
  "Machine Learning", "Information Security", "Computer Architecture", "Programming Fundamentals",
  "Compiler Construction", "Cloud Computing", "Data Mining", "Human Computer Interaction",
  "Digital Logic Design", "Parallel Computing", "Theory of Automata", "Numerical Computing",
  "Advanced Web", "Distributed Systems", "Discrete Mathematics", "Linear Algebra", "Calculus",
  "Physics", "English Composition", "Communication Skills", "Urdu", "Pakistan Studies", "Islamic Studies"
];

const scheduleData = [
  ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].flatMap(weekday =>
    Array.from({length: 7}).map((_, i) => [
      'Fall 2026',
      weekday,
      `${String(9 + i).padStart(2, '0')}:00`,
      `${String(10 + i).padStart(2, '0')}:00`
    ])
  )
];

function formatName(name) {
  return name.toLowerCase().replace(/\s+/g, '');
}
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function getRandomElements(arr, count) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function seed() {
  try {
    // --- Admins ---
    const admins = [
      { email: 'admin@gmail.com', password: await hashPassword('123456'), role: 'Admin' },
      { email: 'admin2@gmail.com', password: await hashPassword('123456'), role: 'Admin' },
      { email: 'admin3@gmail.com', password: await hashPassword('123456'), role: 'Admin' },
      { email: 'admin4@gmail.com', password: await hashPassword('123456'), role: 'Admin' }
    ];
    await prisma.user.createMany({ data: admins, skipDuplicates: true });

    // --- Parents ---
    const parentRecords = [];
    for (let i = 0; i < parentNames.length; i++) {
      const name = parentNames[i];
      const username = formatName(name) + (i > 10 ? i : '');
      const email = `${username}@gmail.com`;
      const password = await hashPassword(username);
      try {
        const user = await prisma.user.create({ data: { email, password, role: 'Parent' } });
        const parent = await prisma.parent.create({
          data: { name, contactInfo: '+92 333 3333333', userId: user.id }
        });
        parentRecords.push(parent);
      } catch (err) {
        // skip dups
      }
    }

    // --- Students ---
    const studentRecords = [];
    for (let i = 0; i < 90; i++) {
      const name = studentNames[i % studentNames.length] + (i >= studentNames.length ? ` ${i}` : "");
      const username = formatName(name);
      const email = `${username}@gmail.com`;
      const password = await hashPassword(username);

      // Assign a parent randomly to 85% of students
      const parent = Math.random() < 0.85 ? parentRecords[getRandomInt(0, parentRecords.length - 1)] : undefined;

      try {
        const user = await prisma.user.create({
          data: { email, password, role: 'Student' }
        });
        const student = await prisma.student.create({
          data: {
            name,
            contactInfo: '+92 333 0000000',
            enrollmentStatus: Math.random() < 0.92 ? 'Enrolled' : 'Pending',
            userId: user.id,
            parentId: parent?.id
          }
        });
        studentRecords.push(student);
      } catch (err) { }
    }

    // --- Teachers ---
    const teacherRecords = [];
    for (let i = 0; i < teacherNames.length; i++) {
      const name = teacherNames[i];
      const username = formatName(name);
      const email = `${username}@gmail.com`;
      const password = await hashPassword(username);
      try {
        const user = await prisma.user.create({
          data: { email, password, role: 'Teacher' }
        });
        const teacher = await prisma.teacher.create({
          data: { name, contactInfo: '+92 333 9999999', userId: user.id }
        });
        teacherRecords.push(teacher);
      } catch (err) { }
    }

    // --- Schedules ---
    await prisma.schedule.createMany({
      data: scheduleData.map(([term, weekday, startTime, endTime]) => ({
        term,
        weekday,
        startTime,
        endTime
      })),
      skipDuplicates: true
    });
    const schedules = await prisma.schedule.findMany();

    const classRecords = [];
    for (let i = 0; i < 85; i++) {
      const teacher = teacherRecords[i % teacherRecords.length];
      const randomSchedules = getRandomElements(schedules, 2 + getRandomInt(0, 2));
      const subject = subjects[i % subjects.length];
      const className = subject;
      try {
        const classObj = await prisma.class.create({
          data: {
            name: className,
            teacherId: teacher.id,
            room: `Room-${100 + i}`,
            schedules: { connect: randomSchedules.map(s => ({ id: s.id })) }
          }
        });
        classRecords.push(classObj);
      } catch (err) { }
    }

    let enrollments = [];
    for (let i = 0; i < studentRecords.length; i++) {
      const student = studentRecords[i];
      const numClasses = getRandomInt(3, 7);
      const chosenClasses = getRandomElements(classRecords, numClasses);
      for (const cl of chosenClasses) {
        try {
          await prisma.enrollment.create({
            data: { studentId: student.id, classId: cl.id }
          });
          enrollments.push({ studentId: student.id, classId: cl.id });
        } catch (err) { }
      }
    }

    const assignmentRecords = [];
    for (let i = 0; i < classRecords.length; i++) {
      const cl = classRecords[i];
      const numAssignments = getRandomInt(3, 5);
      for (let a = 0; a < numAssignments; a++) {
        const dueDate = randomDate(new Date('2025-09-01'), new Date('2025-12-01'));
        try {
          const assignment = await prisma.assignment.create({
            data: {
              classId: cl.id,
              title: `Assignment ${a + 1} for ${cl.name}`,
              description: `Details about assignment ${a + 1} for ${cl.name}.`,
              dueDate,
              resourceUrl: Math.random() > 0.75 ? `https://files.school.edu/resources/${cl.id}_${a}.pdf` : null
            }
          });
          assignmentRecords.push(assignment);
        } catch (err) { }
      }
    }

    let submissionCount = 0;
    for (let i = 0; i < enrollments.length; i++) {
      const enr = enrollments[i];
      const classAssignments = assignmentRecords.filter(a => a.classId === enr.classId);
      const numSubmissions = getRandomInt(1, Math.min(3, classAssignments.length));
      const chosenAssignments = getRandomElements(classAssignments, numSubmissions);
      for (const assn of chosenAssignments) {
        try {
          await prisma.submission.create({
            data: {
              assignmentId: assn.id,
              studentId: enr.studentId,
              submittedAt: randomDate(new Date('2025-09-01'), new Date(assn.dueDate)),
              fileUrl: Math.random() > 0.4 ? `https://files.school.edu/submissions/${enr.studentId}_${assn.id}.pdf` : null,
              fileName: Math.random() > 0.5 ? `submission_${enr.studentId}_${assn.id}.pdf` : null
            }
          });
          submissionCount++;
        } catch (e) { }
      }
    }

    let gradeCount = 0;
    for (let i = 0; i < enrollments.length; i++) {
      const enr = enrollments[i];
      if (Math.random() > 0.06) {
        try {
          await prisma.grade.create({
            data: {
              studentId: enr.studentId,
              classId: enr.classId,
              value: ['A', 'B', 'C', 'D', 'F'][getRandomInt(0, 4)],
              gradedAt: randomDate(new Date('2025-10-01'), new Date('2025-12-20'))
            }
          });
          gradeCount++;
        } catch (e) { }
      }
    }

    let attendanceCount = 0;
    for (let i = 0; i < enrollments.length; i++) {
      const enr = enrollments[i];
      const numAttendances = getRandomInt(10, 16);
      for (let j = 0; j < numAttendances; j++) {
        try {
          await prisma.attendance.create({
            data: {
              studentId: enr.studentId,
              classId: enr.classId,
              dateTime: randomDate(new Date('2025-09-01'), new Date('2025-12-01')),
              status: Math.random() > 0.15 ? 'Present' : 'Absent'
            }
          });
          attendanceCount++;
        } catch (e) { }
      }
    }

    const announcementRecords = [];
    for (let i = 0; i < 30; i++) {
      try {
        const ann = await prisma.announcement.create({
          data: {
            title: i % 3 === 0 ? `School Announcement #${i + 1}` : `Class Update: ${classRecords[i % classRecords.length].name}`,
            body: `Announcement details for ${i % 3 === 0 ? 'school' : classRecords[i % classRecords.length].name}. Please read carefully.`,
            createdAt: randomDate(new Date('2025-08-01'), new Date('2025-12-15'))
          }
        });
        announcementRecords.push(ann);
      } catch (e) { }
    }

    let announcementReadCount = 0;
    for (let i = 0; i < announcementRecords.length; i++) {
      const ann = announcementRecords[i];
      const numReads = getRandomInt(40, 80);
      const readers = getRandomElements(studentRecords, numReads);
      for (const student of readers) {
        try {
          await prisma.announcementRead.create({
            data: {
              announcementId: ann.id,
              studentId: student.id,
              readAt: randomDate(new Date(ann.createdAt), new Date('2025-12-20'))
            }
          });
          announcementReadCount++;
        } catch (e) { }
      }
    }

    console.log('✅ Seed complete!');
    console.log(`Students: ${studentRecords.length}, Teachers: ${teacherRecords.length}, Parents: ${parentRecords.length}`);
    console.log(`Classes: ${classRecords.length}, Assignments: ${assignmentRecords.length}`);
    console.log(`Enrollments: ${enrollments.length}, Submissions: ${submissionCount}`);
    console.log(`Grades: ${gradeCount}, Attendance: ${attendanceCount}`);
    console.log(`Announcements: ${announcementRecords.length}, AnnouncementReads: ${announcementReadCount}`);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seed();