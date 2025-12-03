const { PrismaClient } = require('@prisma/client');
const XLSX = require('xlsx');

const prisma = new PrismaClient();

async function exportToExcel() {
  try {
    // Fetch data from all your Prisma models
    const data = {
        Users: await prisma.user.findMany(),
        Schools: await prisma.school.findMany(),
        Classes: await prisma.class.findMany(),
        Teachers: await prisma.teacher.findMany(),
        Students: await prisma.student.findMany(),
        Attendancedays: await prisma.attendanceday.findMany(),
        AttendancePeriods: await prisma.attendancePeriod.findMany(),
        Announcements: await prisma.announcement.findMany(),
        Notices: await prisma.notice.findMany(),
        Tasks: await prisma.task.findMany(),
        StudentDiaries: await prisma.studentDiary.findMany(),
        Timetables: await prisma.timetable.findMany(),
        Exams: await prisma.exam.findMany(),
        Todos: await prisma.todo.findMany(),
        Assignments: await prisma.assignment.findMany()
    };

    const workbook = XLSX.utils.book_new();

    for (const modelName in data) {
      const worksheet = XLSX.utils.json_to_sheet(data[modelName]);
      XLSX.utils.book_append_sheet(workbook, worksheet, modelName);
    }

    XLSX.writeFile(workbook, 'data.xlsx');
    console.log('Data exported to data.xlsx');
  } catch (error) {
    console.error('Error exporting data to Excel:', error);
  } finally {
    await prisma.$disconnect();
  }
}

exportToExcel();