import mongoose, { Schema } from "mongoose";

const imageSchema = new Schema(
    {
        url:
        {
            type: String,
            required: true
        },
        name:
        {
            type: String
        },
        category:
        {
            type: String,
            trim: true
        },
        uploadedBy:
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    },
    {
        timestamps: true
    }
)

export const Image = mongoose.models?.Image || mongoose.model('Image', imageSchema)