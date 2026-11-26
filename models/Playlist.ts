import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IPlaylistVideo {
  _id: Types.ObjectId;
  video: Types.ObjectId;
  addedAt: Date;
}

export interface IPlaylist {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  name: string;
  description: string;
  videos: IPlaylistVideo[];
  createdAt: Date;
  updatedAt: Date;
}

const playlistVideoSchema = new Schema<IPlaylistVideo>(
  {
    video: { type: Schema.Types.ObjectId, ref: "Video", required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const playlistSchema = new Schema<IPlaylist>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 2000 },
    videos: { type: [playlistVideoSchema], default: [] },
  },
  { timestamps: true },
);

playlistSchema.index({ owner: 1, createdAt: -1 });

export const Playlist: Model<IPlaylist> =
  (models.Playlist as Model<IPlaylist>) ||
  model<IPlaylist>("Playlist", playlistSchema);
