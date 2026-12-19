import { Article } from "@/models/article.model";
import { User } from "@/models/user.model";

class ArticleService
{
    async create(data)
    {
        try
        {
            const article = await Article.create(data);
            return article;
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to create article');
        }
    }

    async findAll()
    {
        try
        {
            const articles = await Article.find()
                .sort({ createdAt: -1 })
                .populate({ path: 'author', model: User });
            return articles;
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to fetch articles');
        }
    }

    async findByAuthor(authorId)
    {
        try
        {
            const articles = await Article.find({ author: authorId })
                .sort({ createdAt: -1 })
                .populate({ path: 'author', model: User });
            return articles;
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to fetch articles for this author');
        }
    }

    async findByTitle(title)
    {
        try
        {
            const decoded = decodeURIComponent(title).trim()
            const escaped = decoded.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            return await Article.findOne({ title: { $regex: new RegExp(`^${escaped}$`, 'i') } })
                .populate({ path: 'author', model: User });
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to fetch article by title');
        }
    }

    async getById(articleId)
    {
        try
        {
            const article = await Article.findById(articleId)
                .populate({ path: 'author', model: User });
            return article;
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to fetch article');
        }
    }

    async update(articleId, data)
    {
        try
        {
            const article = await Article.findByIdAndUpdate(
                articleId,
                { $set: data },
                { new: true, runValidators: true }
            );
            return article;
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to update article');
        }
    }

    async deleteById(articleId)
    {
        try
        {
            const article = await Article.findByIdAndDelete(articleId);
            return article;
        }
        catch (error)
        {
            console.log(error);
            throw new Error('Failed to delete article');
        }
    }
}

export const articleService = new ArticleService();