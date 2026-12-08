import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { isDbConnected } from '../config/db.js';
import { mockAssessments, mockAssessmentResults } from '../utils/mockStore.js';

export const getAssessments = async (req, res) => {
  const data = isDbConnected() ? await Assessment.find().lean() : mockAssessments;
  return res.json({ success: true, data });
};

export const getAssessmentForQuiz = async (req, res) => {
  const item = mockAssessments.find((a) => String(a._id) === String(req.params.id));
  if (!item) return res.status(404).json({ success: false, message: 'Assessment not found' });
  return res.json({ success: true, data: item });
};
