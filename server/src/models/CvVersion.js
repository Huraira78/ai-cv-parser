import { Schema, model } from 'mongoose';
import { profileContentFields } from './Profile.js';

const scorePart = { score: Number, max: Number };

// The saved result of services/analysis; null until the version is analysed.
const analysisSchema = new Schema(
  {
    atsScore: Number,
    breakdown: {
      keywords: scorePart,
      skills: scorePart,
      sections: scorePart,
    },
    missingKeywords: [String],
    suggestions: [String],
  },
  { _id: false },
);

const cvVersionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: String,
    targetRole: String,
    jobDescription: String,
    content: new Schema(profileContentFields, { _id: false }),
    analysis: { type: analysisSchema, default: null },
  },
  { timestamps: { createdAt: false } },
);

// Serves every query: all filter by userId, and the list sorts by most recently updated.
cvVersionSchema.index({ userId: 1, updatedAt: -1 });

export const CvVersion = model('CvVersion', cvVersionSchema);
