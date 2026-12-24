// Creates (or resets) a demo MERN Stack student and a demo tutor, filled with sample data.
//
// Usage (from the server folder, with MONGO_URI pointing at the target database):
//   node scripts/seedDemo.js <studentPassword> <tutorPassword>
//
// Re-running it resets both demo accounts and their data to the same starting state.
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "#config/db.js";
import { User } from "#models/user.models.js";
import { Course } from "#models/course.models.js";
import { PrepLog } from "#models/preplog.models.js";
import { RecruiterNetwork } from "#models/recruiterNetwork.models.js";
import { TuitionRequest } from "#models/tuitionRequest.models.js";

dotenv.config();

const STUDENT = { email: "demo.student@prepyatra.test", username: "demostudent", fullName: "Demo Student" };
const TUTOR = { email: "demo.tutor@prepyatra.test", username: "demotutor", fullName: "Demo Tutor" };

const [studentPassword, tutorPassword] = process.argv.slice(2);
if (!studentPassword || !tutorPassword) {
    console.error("Usage: node scripts/seedDemo.js <studentPassword> <tutorPassword>");
    process.exit(1);
}

const daysAgo = (n, hour = 19) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(hour, 0, 0, 0);
    return d;
};

const PREP_LOGS = [
    { title: "React hooks deep dive", description: "useState, useEffect, useMemo and custom hooks. Built a useFetch hook.", timespend: 90, day: 0 },
    { title: "Express REST API", description: "Built CRUD routes with validation middleware and centralized error handling.", timespend: 120, day: 1 },
    { title: "MongoDB aggregation", description: "Practised $match, $group, $lookup and indexes for query performance.", timespend: 75, day: 2 },
    { title: "JWT auth flow", description: "Access + refresh tokens with httpOnly cookies, protected routes in React.", timespend: 100, day: 3 },
    { title: "DSA: arrays & hashing", description: "Solved 6 LeetCode problems: two sum, group anagrams, top k frequent.", timespend: 60, day: 4 },
    { title: "Node.js event loop", description: "Revised call stack, microtasks vs macrotasks, streams and buffers.", timespend: 45, day: 6 },
    { title: "Mock interview prep", description: "Prepared STAR answers and walked through my MERN project architecture.", timespend: 50, day: 8 },
];

const RECRUITERS = [
    { name: "Priya Sharma", email: "priya.sharma@example.com", phone: "9876543210", company: "Razorpay", appliedFor: "MERN Stack Developer", status: "interviewing", followUpDate: daysAgo(-3), lastInterviewDate: daysAgo(2), link: "https://www.linkedin.com/", comments: "Cleared round 1 (JS + React). Round 2 is system design." },
    { name: "Rahul Verma", email: "rahul.verma@example.com", phone: "9812345678", company: "Zomato", appliedFor: "Full Stack Engineer", status: "screening", followUpDate: daysAgo(-5), comments: "Shared resume, waiting for screening call." },
    { name: "Ananya Iyer", email: "ananya.iyer@example.com", company: "Freshworks", appliedFor: "Frontend Developer (React)", status: "in_progress", lastInterviewDate: daysAgo(6), comments: "Take-home assignment submitted." },
    { name: "Karan Mehta", email: "karan.mehta@example.com", phone: "9988776655", company: "Swiggy", appliedFor: "Node.js Backend Developer", status: "offer_letter", lastInterviewDate: daysAgo(10), comments: "Offer received. Negotiating joining date." },
    { name: "Sneha Kapoor", email: "sneha.kapoor@example.com", company: "Paytm", appliedFor: "SDE 1 - MERN", status: "rejected", lastInterviewDate: daysAgo(14), comments: "Rejected after DSA round. Practise graphs and DP." },
];

async function upsertUser(info, password, role, courseId) {
    let user = await User.findOne({ $or: [{ email: info.email }, { username: info.username }] });
    if (!user) user = new User({ ...info });
    Object.assign(user, info, { role, password, isBlocked: false, courseId: courseId ?? undefined });
    await user.save(); // pre-save hook hashes the password
    return user;
}

async function run() {
    await connectDB();

    const course = await Course.findOne({ title: /^MERN Stack$/i });
    if (!course) throw new Error('Course "MERN Stack" not found. Run scripts/seedCourses.js first.');

    const student = await upsertUser(STUDENT, studentPassword, "student", course._id);
    const tutor = await upsertUser(TUTOR, tutorPassword, "tutor", null);

    await Promise.all([
        PrepLog.deleteMany({ userId: student._id }),
        RecruiterNetwork.deleteMany({ userId: student._id }),
        TuitionRequest.deleteMany({ $or: [{ studentId: student._id }, { tutorId: tutor._id }] }),
    ]);

    await PrepLog.insertMany(
        PREP_LOGS.map(({ day, ...log }) => ({ ...log, userId: student._id, createdAt: daysAgo(day), updatedAt: daysAgo(day) })),
        { timestamps: false }
    );

    await RecruiterNetwork.insertMany(RECRUITERS.map((r) => ({ ...r, userId: student._id })));

    const otherCourse = await Course.findOne({ _id: { $ne: course._id } });
    await TuitionRequest.insertMany([
        // Accepted: shows under the tutor's "Accepted Courses" and the admin appointments.
        { studentId: student._id, courseId: course._id, message: "Need help with Redux Toolkit and React performance.", status: "accepted", tutorId: tutor._id, price: 1500 },
        // Offered: the student can accept or reject this from the dashboard.
        { studentId: student._id, courseId: course._id, message: "Mock interview practice for MERN backend rounds.", status: "offered", tutorId: tutor._id, price: 800 },
        // Open: shows in the tutor's "Open Tuition Requests" so they can make an offer.
        ...(otherCourse ? [{ studentId: student._id, courseId: otherCourse._id, message: "Looking for help with DSA basics.", status: "open" }] : []),
    ]);

    console.log("Demo data ready:");
    console.log(`  Student: ${STUDENT.email}  (course: ${course.title}, ${PREP_LOGS.length} prep logs, ${RECRUITERS.length} recruiters, 3 tutor requests)`);
    console.log(`  Tutor:   ${TUTOR.email}`);
    await mongoose.connection.close();
}

run().catch(async (error) => {
    console.error("Failed:", error.message);
    await mongoose.connection.close();
    process.exit(1);
});
