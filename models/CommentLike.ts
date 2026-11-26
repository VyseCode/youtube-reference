import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ICommentLike {
  _id: Types.ObjectId;
  comment: Types.ObjectId;
  user: Types.ObjectId;
  createdAt: Date;
}

const commentLikeSchema = new Schema<ICommentLike>(
  {
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

commentLikeSchema.index({ comment: 1, user: 1 }, { unique: true });

export const CommentLike: Model<ICommentLike> =
  (models.CommentLike as Model<ICommentLike>) ||
  model<ICommentLike>("CommentLike", commentLikeSchema);
