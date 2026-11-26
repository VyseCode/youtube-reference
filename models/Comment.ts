import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IComment {
  _id: Types.ObjectId;
  video: Types.ObjectId;
  author: Types.ObjectId;
  parent: Types.ObjectId | null;
  content: string;
  likesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    video: {
      type: Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    content: { type: String, required: true, trim: true, maxlength: 3000 },
    likesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

commentSchema.index({ video: 1, parent: 1, createdAt: 1 });
commentSchema.index({ parent: 1 });

export const Comment: Model<IComment> =
  (models.Comment as Model<IComment>) ||
  model<IComment>("Comment", commentSchema);
