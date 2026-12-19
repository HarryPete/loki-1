import dbConnect from '@/dbConfig/dbConnect'
import { NextResponse } from 'next/server'
import enrollmentService from '@/services/enrollment.service'

const enrollmentInstance = new enrollmentService()

export async function GET(req, { params }) {
    try {
        await dbConnect()
        const { enrollmentId } = await params
        const enrollment = await enrollmentInstance.getEnrollmentById(enrollmentId)
        if (!enrollment) return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })

        const allDone = enrollment.batch.sessions.every((s) => s.status === 'Completed')
        if (!allDone) return NextResponse.json({ error: 'Certificate not yet issued' }, { status: 403 })

        return NextResponse.json({
            name: enrollment.user.name,
            course: enrollment.batch.course.title,
            issuedOn: enrollment.batch.endDate,
            valid: true,
        })
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
