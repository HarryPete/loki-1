import dbConnect from "@/dbConfig/dbConnect";
import { NextResponse } from "next/server";
const batchInstance = new batchService();
import batchService from "@/services/batch.service";
const courseInstance = new courseService();
import courseService from "@/services/course.service";

export async function GET(req, {params})
{
    try
    {
        await dbConnect();

        const {batchId} = await params;
        const isObjectId = /^[a-f\d]{24}$/i.test(batchId);
        const batch = isObjectId
            ? await batchInstance.findByObjectId(batchId)
            : await batchInstance.findById(batchId);
        return NextResponse.json(batch)
    }
    catch(error)
    {
        return NextResponse.json({error: error.message})
    }
}

export async function PUT(req, {params})
{
    try
    {
        await dbConnect();

        const {batchId} = await params;
        const batchDetails = await req.json();
        const { type } = batchDetails

        if(type === "assign")
        {
            await batchInstance.addQuizToBatch(batchId, batchDetails.mock);
            return NextResponse.json({message: 'Mock Assigned'})
        }

        if(type === "visibility")
        {
            await batchInstance.updateMockVisibility(batchId, batchDetails.id, batchDetails.visibility);
            return NextResponse.json({message: `Mock Visibility Updated`})
        }

        if(type === "retake")
        {
            await batchInstance.updateMockStatus(batchId, batchDetails.id, batchDetails.status);
            return NextResponse.json({message: `Mock Retake ${batchDetails.status}`})
        }

        if(type === "access")
        {
            await batchInstance.updateBatchAccess(batchId, batchDetails.access);
            return NextResponse.json({message: batchDetails.access ? 'Batch Access Granted' : 'Batch Access Revoked'})
        }

        if(type === "allowRetake")
        {
            const { Batch } = await import("@/models/batch.model");
            await Batch.findOneAndUpdate(
                { _id: batchId, "mocks._id": batchDetails.mockId },
                { $set: { "mocks.$.allowRetake": batchDetails.allowRetake } }
            );
            return NextResponse.json({ message: batchDetails.allowRetake ? 'Retake Enabled' : 'Retake Disabled' });
        }

        if(type === "homepage")
        {
            const { Batch } = await import("@/models/batch.model");
            const updates = {};
            if (batchDetails.status !== undefined) updates.status = batchDetails.status;
            if (batchDetails.featured !== undefined) updates.featured = batchDetails.featured;
            if (batchDetails.description !== undefined) updates.description = batchDetails.description;
            if (batchDetails.showOnHomepage !== undefined) updates.showOnHomepage = batchDetails.showOnHomepage;
            await Batch.findByIdAndUpdate(batchId, { $set: updates });
            return NextResponse.json({ message: 'Homepage settings updated' });
        }

        if(type === "enrollmentStatus")
        {
            await batchInstance.updateBatchEnrollmentStatus(batchId, batchDetails.enrollmentStatus);
            if(batchDetails.enrollmentStatus)
                await courseInstance.enableEnrollment(batchDetails.courseId, batchId)
            else
                await courseInstance.disableEnrollment(batchDetails.courseId, batchId )
            return NextResponse.json({message: !batchDetails.enrollmentStatus ? 'Enrollment Disabled' : 'Enrollment Enabled'})
        }
    }
    catch(error)
    {
        return NextResponse.json({error: error.message})
    }
}

export async function DELETE(req, {params})
{
    try
    {
        await dbConnect();

        const {batchId} = params;
        await batchInstance.deleteById(batchId);
        return NextResponse.json({message: 'deleted'})
    }
    catch(error)
    {
        return NextResponse.json(batch)
    }
}