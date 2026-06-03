const mongoose = require('mongoose');
const connectDB = require('./connections/database');
const {User, Course, Module, Lesson, Quiz} = require('./models');

async function test() {
  await connectDB();
  console.log('Connected to DB');

  const jane = await User.findOne({name: /jane/i});
  if (!jane) {
    console.log('Jane not found');
    await mongoose.disconnect();
    return;
  }

  const courses = await Course.find({tenantId: jane.tenantId, isDeleted: false});
  console.log(`Jane's Tenant (${jane.tenantId}) Courses:`, courses.map((c) => ({
    _id: c._id,
    title: c.title,
  })));

  for (const c of courses) {
    console.log(`\nCourse: ${c.title} (${c._id})`);

    const modules = await Module.find({courseId: c._id, isDeleted: false});
    console.log(`Modules count: ${modules.length}`);

    for (const m of modules) {
      console.log(`  Module: ${m.title} (${m._id})`);
      const lessons = await Lesson.find({moduleId: m._id, isDeleted: false});
      console.log(`  Lessons count: ${lessons.length}`);
      for (const l of lessons) {
        console.log(`    Lesson: ${l.title} (${l._id}) - Type: ${l.type}, VideoUrl: ${
          l.videoUrl || 'NONE'
        }`);
      }
    }

    const quizzes = await Quiz.find({courseId: c._id});
    console.log(`Quizzes count: ${quizzes.length}`);
    for (const q of quizzes) {
      console.log(`  Quiz: ${q.title} (${q._id}) - Published: ${q.isPublished}`);
    }
  }

  await mongoose.disconnect();
}

test().catch(console.error);
