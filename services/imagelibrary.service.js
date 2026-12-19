import { Image } from "../models/imagelibrary.model";

class imageService
{
    async create(data)
    {
        try
        {
            const image = await Image.create(data);
            return image;
        }
        catch (error)
        {
            throw new Error('Failed to save image');
        }
    }

    async findAll(filter = {})
    {
        try
        {
            const images = await Image.find(filter).sort({ createdAt: -1 });
            return images;
        }
        catch (error)
        {
            throw new Error('Failed to fetch images');
        }
    }

    async deleteById(imageId)
    {
        try
        {
            const image = await Image.findByIdAndDelete(imageId);
            return image;
        }
        catch (error)
        {
            throw new Error('Failed to delete image');
        }
    }
}

export default imageService;