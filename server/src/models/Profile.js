import { Schema, model } from 'mongoose';

const entries = (fields) => [new Schema(fields, { _id: false })];

// Storage typing for schemas/profile.js; zod validates every key before a write,
// so no defaults or validators are repeated here. CvVersion.content reuses these fields.
export const profileContentFields = {
  name: String,
  summary: String,
  contact: {
    email: String,
    phone: String,
    location: String,
    links: [String],
  },
  skills: [String],
  education: entries({
    institution: String,
    degree: String,
    field: String,
    startDate: String,
    endDate: String,
    details: String,
  }),
  experience: entries({
    title: String,
    company: String,
    location: String,
    startDate: String,
    endDate: String,
    highlights: [String],
  }),
  projects: entries({
    name: String,
    description: String,
    technologies: [String],
    link: String,
  }),
};

const profileSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  ...profileContentFields,
});

export const Profile = model('Profile', profileSchema);
