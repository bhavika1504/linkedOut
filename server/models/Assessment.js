import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctIndex: { type: Number, required: true },
  explanation: { type: String, default: '' }
});

const assessmentSchema = new mongoose.Schema(
  {
    skillTag: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['Frontend', 'Backend', 'Full Stack', 'Languages', 'Database', 'Cloud & DevOps'],
      default: 'Frontend'
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate'
    },
    description: {
      type: String,
      default: ''
    },
    icon: {
      type: String,
      default: 'code'
    },
    timeLimitMinutes: {
      type: Number,
      default: 10
    },
    passingScorePercentage: {
      type: Number,
      default: 70
    },
    questions: [questionSchema]
  },
  {
    timestamps: true
  }
);

const Assessment = mongoose.models.Assessment || mongoose.model('Assessment', assessmentSchema);
export default Assessment;
