import { NextResponse } from "next/server";
import dbConnect from "@/dbConfig/dbConnect";
import { articleService } from "@/services/article.service";

export async function GET(req, { params })
{
    try
    {
        await dbConnect();
        const { articleId } = await params;

        const article = await articleService.getById(articleId);

        if (!article)
            return NextResponse.json({ error: 'Article not found' }, { status: 404 });

        return NextResponse.json(article);
    }
    catch (error)
    {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req, { params })
{
    try
    {
        await dbConnect();
        const { articleId } = await params;
        const body = await req.json();

        const article = await articleService.update(articleId, body);

        if (!article)
            return NextResponse.json({ error: 'Article not found' }, { status: 404 });

        return NextResponse.json(article);
    }
    catch (error)
    {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(req, { params })
{
    try
    {
        await dbConnect();
        const { articleId } = await params;

        const article = await articleService.deleteById(articleId);

        if (!article)
            return NextResponse.json({ error: 'Article not found' }, { status: 404 });

        return NextResponse.json({ message: 'Article deleted successfully' });
    }
    catch (error)
    {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}