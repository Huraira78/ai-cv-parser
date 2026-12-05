import { Schema, model } from 'mongoose';

// Storage mirror of schemas/profile.js; zod validates, so Mongoose only types and defaults.
const optionalText = { type: String, default: null };
const textList = { type: [String], default: [] };
const entries = (fields) => ({
  type: [new Schema(fields, { _id: false })],
  default: [],
});

const profileContentFields = {
  name: optionalText,
  summary: optionalText,
  contact: {
    email: optionalText,
    phone: optionalText,
    location: optionalText,
    links: textList,
  },
  skills: textList,
  education: entries({
    institution: String,
    degree: optionalText,
    field: optionalText,
    startDate: optionalText,
    endDate: optionalText,
    details: optionalText,
  }),
  experience: entries({
    title: String,
    company: String,
    location: optionalText,
    startDate: optionalText,
    endDate: optionalText,
    highlights: textList,
  }),
  projects: entries({
    name: String,
    description: optionalText,
    technologies: textList,
    link: optionalText,
  }),
};

const profileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    ...profileContentFields,
  },
  { timestamps: true },
);

export const Profile = model('Profile', profileSchema);
