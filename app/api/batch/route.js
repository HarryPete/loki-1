import dbConnect from "@/dbConfig/dbConnect";
import batchService from "@/services/batch.service";
const batchInstance = new batchService();
import courseService from "@/services/course.service";
const courseInstance = new courseService();
import sessionService from "@/services/session.service";
import { NextResponse } from "next/server";
const sessionInstance = new sessionService();

export async function POST(req, { params }) {
  try {
    await dbConnect();

    const { title, courseId, mentor, startDate, endDate } = await req.json();
    const [newBatch, course] = await Promise.all([
        batchInstance.addNewBatch(title, courseId, mentor, startDate, endDate),
        courseInstance.getByCourseId(courseId),
    ]);

    if (course.lectures?.length) {
        const lectureIds = course.lectures.map((l) => l._id);
        const sessions = await sessionInstance.addManySessions(lectureIds);
        const sessionIds = sessions.map((s) => s._id);
        await batchInstance.bulkAddSessions(newBatch._id, sessionIds);
    }

    return NextResponse.json({ message: 'Batch added successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message });
  }
}

export async function GET(req, res)
{
    try
    {
        await dbConnect();

        const batches = await batchInstance.getAllBatches();
        return NextResponse.json(batches)
    }
    catch(error)
    {
        return NextResponse.json({error: error.message})
    }
}