import dbConnect from "@/dbConfig/dbConnect";
import { NextResponse } from "next/server";
import { Batch } from "@/models/batch.model";
import { Course } from "@/models/course.model";

export async function GET() {
    try {
        await dbConnect();
        const batches = await Batch.find({ showOnHomepage: true })
            .populate({ path: "course", model: Course, select: "id title description imageURL" })
            .select("title description status featured startDate course")
            .sort({ startDate: 1 });
        return NextResponse.json(batches);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
