import dbConnect from "@/dbConfig/dbConnect";
import imageService from "@/services/imagelibrary.service";
const imageInstance = new imageService();
import { NextResponse } from "next/server";
import { v2 as cloudinary } from 'cloudinary'

export async function GET(req)
{
    try
    {
        await dbConnect();

        const { searchParams } = new URL(req.url);
        const category = searchParams.get('category');

        const images = await imageInstance.findAll(category ? { category } : {});
        return NextResponse.json(images);
    }
    catch(error)
    {
        return NextResponse.json({error: error.message})
    }
}

export async function POST(req)
{
    try
    {
        await dbConnect();

        const body = await req.json();

        if(!body?.imageURL)
            return NextResponse.json({error: 'imageURL is required'}, {status: 400})

        cloudinary.config({
            cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        });

        // Cloudinary accepts either a remote https:// URL or a base64 data URI
        // here, so this one call covers both "paste a URL" and "upload from
        // device" (the browser turns an upload into a base64 data URI first).
        const result = await cloudinary.uploader.upload(body.imageURL,
        {
            folder: "image-library/",
        });

        const image = await imageInstance.create({
            url: result.secure_url,
            name: body.name,
            category: body.category,
            uploadedBy: body.uploadedBy
        });

        return NextResponse.json(image, {status: 201})
    }
    catch(error)
    {
        return NextResponse.json({error: error.message})
    }
}