import dbConnect from "@/dbConfig/dbConnect";
import { NextResponse } from "next/server";
import sessionService from "@/services/session.service";
import batchService from "@/services/batch.service";

const sessionInstance = new sessionService();
const batchInstance = new batchService();

export async function POST(req) {
    try {
        await dbConnect();
        const { batchId, lectureId, sessionNumber } = await req.json();
        const session = await sessionInstance.addNewSession(sessionNumber, lectureId);
        await batchInstance.updateSessions(batchId, session._id.toString());
        return NextResponse.json({ message: "Session created", session });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
