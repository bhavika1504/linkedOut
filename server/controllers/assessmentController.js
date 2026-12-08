import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { mockAssessments, mockAssessmentResults } from '../utils/mockStore.js';

export const getAssessments = async (req, res) => {
  return res.json({ success: true, data: mockAssessments });
};

export const getAssessmentForQuiz = async (req, res) => {
  const item = mockAssessments.find((a) => String(a._id) === String(req.params.id));
  if (!item) return res.status(404).json({ success: false, message: 'Assessment not found' });
  return res.json({ success: true, data: item });
};

export const submitAssessment = async (req, res) => {
  return res.status(201).json({ success: true, data: { passed: true } });
};

export const getMyAssessmentResults = async (req, res) => {
  return res.json({ success: true, data: mockAssessmentResults });
};
