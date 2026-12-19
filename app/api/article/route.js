import { NextResponse } from "next/server";
import dbConnect from "@/dbConfig/dbConnect";
import { articleService } from "@/services/article.service";

export async function GET(req)
{
    try
    {
        await dbConnect();

        const { searchParams } = new URL(req.url);
        const authorId = searchParams.get('authorId');

        const articles = authorId
            ? await articleService.findByAuthor(authorId)
            : await articleService.findAll();

        return NextResponse.json(articles);
    }
    catch (error)
    {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req)
{
    try
    {
        await dbConnect();
        const body = await req.json();

        if (!body.title)
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });

        const article = await articleService.create(body);
        return NextResponse.json(article, { status: 201 });
    }
    catch (error)
    {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}