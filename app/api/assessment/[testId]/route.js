import dbConnect from "@/dbConfig/dbConnect";
import { NextResponse } from "next/server";
import testService from "@/services/test.service";
import { Test } from "@/models/test.model";
const testInstance = new testService();

export async function PUT(req, {params})
{
    try
    {
        await dbConnect();
        const {testId} = await params;
        const mockDetails = await req.json();

        if (mockDetails.status === 'Pending') {
            const existing = await Test.findById(testId).select('takes');
            const takes = existing?.takes ?? 0;
            if (takes >= 5)
                return NextResponse.json({ error: 'Retake limit reached (5 attempts)' }, { status: 400 });
            await testInstance.updateScores(testId, { answers: [], status: 'Pending', takes: takes + 1 });
            return NextResponse.json({ message: 'Assessment reset' });
        }

        await testInstance.updateScores(testId, mockDetails);
        return NextResponse.json({ message: 'Assessment completed' });
    }
    catch(error)
    {
        return NextResponse.json({error: error.message})
    }
}

export async function GET(req, {params}) 
{
    try
    {
        await dbConnect();
        const {testId} = await params;
        const test = await testInstance.findById(testId);
        return NextResponse.json(test);
    }
    catch(error)
    {
        return NextResponse.json({error: error.message});
    }
}