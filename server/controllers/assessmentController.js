import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import CareerTwin from '../models/CareerTwin.js';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import {
  mockAssessments,
  mockAssessmentResults,
  mockCareerTwins,
  mockUsers
} from '../utils/mockStore.js';
import { calculateProfileCompletion } from '../utils/matching.js';

const sanitizeAssessmentMeta = (a, userResults = []) => {
  const attempts = userResults.filter(
    (r) => String(r.assessmentId) === String(a._id) || r.skillTag === a.skillTag
  );
  const bestResult = attempts.reduce(
    (best, cur) => (!best || cur.percentage > best.percentage ? cur : best),
    null
  );

  return {
    _id: a._id,
    skillTag: a.skillTag,
    title: a.title,
    category: a.category,
    difficulty: a.difficulty,
    description: a.description,
    icon: a.icon,
    timeLimitMinutes: a.timeLimitMinutes,
    passingScorePercentage: a.passingScorePercentage,
    questionCount: (a.questions || []).length,
    userBestPercentage: bestResult ? bestResult.percentage : null,
    userPassed: attempts.some((r) => r.passed),
    attemptsCount: attempts.length
  };
};

const verifySkillOnCareerTwin = async (userId, skillTag, percentage) => {
  if (isDbConnected()) {
    try {
      let twin = await CareerTwin.findOne({ userId });
      if (twin) {
        const existing = twin.skills.find(
          (s) => s.name.toLowerCase() === skillTag.toLowerCase()
        );
        if (existing) {
          existing.verified = true;
          existing.verifiedScore = Math.max(existing.verifiedScore || 0, percentage);
        } else {
          twin.skills.push({
            name: skillTag,
            category: 'Other',
            proficiency: percentage >= 90 ? 'Expert' : 'Advanced',
            verified: true,
            verifiedScore: percentage
          });
        }
        twin.calculateCompletion();
        await twin.save();
        return twin;
      }
    } catch {
      // Fallback to mockStore
    }
  }

  const twin = mockCareerTwins.find((t) => String(t.userId) === String(userId));
  if (twin) {
    twin.skills = twin.skills || [];
    const existing = twin.skills.find(
      (s) => s.name.toLowerCase() === skillTag.toLowerCase()
    );
    if (existing) {
      existing.verified = true;
      existing.verifiedScore = Math.max(existing.verifiedScore || 0, percentage);
    } else {
      twin.skills.push({
        _id: `sk_${Date.now()}`,
        name: skillTag,
        category: 'Other',
        proficiency: percentage >= 90 ? 'Expert' : 'Advanced',
        verified: true,
        verifiedScore: percentage
      });
    }
    twin.profileCompletion = calculateProfileCompletion(twin);
  }
  return twin;
};

// @desc    List all skill assessments with optional filters
// @route   GET /api/assessments
export const getAssessments = async (req, res) => {
  try {
    const { search, category, difficulty } = req.query;

    let assessments = [];
    if (isDbConnected()) {
      assessments = await Assessment.find().lean();
    }
    if (assessments.length === 0) {
      assessments = mockAssessments;
    }

    if (search) {
      const q = search.toLowerCase();
      assessments = assessments.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.skillTag.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      assessments = assessments.filter((a) => a.category === category);
    }

    if (difficulty && difficulty !== 'All') {
      assessments = assessments.filter((a) => a.difficulty === difficulty);
    }

    let userResults = [];
    if (req.user) {
      if (isDbConnected()) {
        try {
          userResults = await AssessmentResult.find({ userId: req.user._id }).lean();
        } catch {
          // ignore
        }
      }
      if (userResults.length === 0) {
        userResults = mockAssessmentResults.filter(
          (r) => String(r.userId) === String(req.user._id)
        );
      }
    }

    const data = assessments.map((a) => sanitizeAssessmentMeta(a, userResults));
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single assessment questions (without correctIndex) to start quiz
// @route   GET /api/assessments/:id
export const getAssessmentForQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    let assessment = null;

    if (isDbConnected()) {
      try {
        assessment = await Assessment.findById(id).lean();
      } catch {
        // Fallback
      }
    }
    if (!assessment) {
      assessment = mockAssessments.find((a) => String(a._id) === String(id));
    }

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found' });
    }

    const safeQuestions = (assessment.questions || []).map((q, index) => ({
      index,
      questionText: q.questionText,
      options: q.options
    }));

    return res.json({
      success: true,
      data: {
        _id: assessment._id,
        skillTag: assessment.skillTag,
        title: assessment.title,
        category: assessment.category,
        difficulty: assessment.difficulty,
        description: assessment.description,
        icon: assessment.icon,
        timeLimitMinutes: assessment.timeLimitMinutes,
        passingScorePercentage: assessment.passingScorePercentage,
        questions: safeQuestions
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit assessment answers, grade, compute bonus points, and verify skill
// @route   POST /api/assessments/:id/submit
export const submitAssessment = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers = [], durationSeconds = 180 } = req.body;
    const userId = req.user._id;

    let assessment = null;
    if (isDbConnected()) {
      try {
        assessment = await Assessment.findById(id).lean();
      } catch {
        // Fallback
      }
    }
    if (!assessment) {
      assessment = mockAssessments.find((a) => String(a._id) === String(id));
    }

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found' });
    }

    const questions = assessment.questions || [];
    let score = 0;
    const breakdown = questions.map((q, idx) => {
      const selectedOption = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const isCorrect = selectedOption === q.correctIndex;
      if (isCorrect) score += 1;
      return {
        questionIndex: idx,
        questionText: q.questionText,
        options: q.options,
        selectedOption,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation || ''
      };
    });

    const totalQuestions = questions.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = percentage >= (assessment.passingScorePercentage || 70);

    // CareerHub-inspired difficulty & speed bonus for Global Ranking
    const difficultyMultiplier =
      assessment.difficulty === 'Advanced' ? 1.2 : assessment.difficulty === 'Intermediate' ? 1.1 : 1.0;
    const speedBonus = passed && durationSeconds > 0 && durationSeconds <= 120 ? 10 : 0;
    const pointsEarned = Math.round(percentage * difficultyMultiplier + speedBonus);

    let savedResult = null;
    if (isDbConnected()) {
      try {
        savedResult = await AssessmentResult.create({
          userId,
          assessmentId: assessment._id,
          skillTag: assessment.skillTag,
          score,
          totalQuestions,
          percentage,
          passed,
          durationSeconds,
          pointsEarned,
          answers: breakdown.map(({ questionIndex, selectedOption, isCorrect }) => ({
            questionIndex,
            selectedOption,
            isCorrect
          }))
        });
      } catch {
        // Fallback to mockStore
      }
    }

    if (!savedResult) {
      savedResult = {
        _id: `res_${Date.now()}`,
        userId,
        assessmentId: assessment._id,
        skillTag: assessment.skillTag,
        score,
        totalQuestions,
        percentage,
        passed,
        durationSeconds,
        pointsEarned,
        answers: breakdown.map(({ questionIndex, selectedOption, isCorrect }) => ({
          questionIndex,
          selectedOption,
          isCorrect
        })),
        takenAt: new Date()
      };
      mockAssessmentResults.unshift(savedResult);
    }

    let skillVerified = false;
    if (passed) {
      await verifySkillOnCareerTwin(userId, assessment.skillTag, percentage);
      skillVerified = true;
    }

    return res.status(201).json({
      success: true,
      data: {
        result: savedResult,
        score,
        totalQuestions,
        percentage,
        passed,
        pointsEarned,
        skillVerified,
        skillTag: assessment.skillTag,
        breakdown
      },
      message: passed
        ? `Passed! ${assessment.skillTag} is now Verified on your Career Twin.`
        : `Scored ${percentage}%. Reach ${assessment.passingScorePercentage}% to earn the Verified badge.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current student's assessment history
// @route   GET /api/assessments/results/me
export const getMyAssessmentResults = async (req, res) => {
  try {
    const userId = req.user._id;
    let results = [];

    if (isDbConnected()) {
      try {
        results = await AssessmentResult.find({ userId }).sort({ takenAt: -1 }).lean();
      } catch {
        // Fallback
      }
    }

    if (results.length === 0) {
      results = mockAssessmentResults
        .filter((r) => String(r.userId) === String(userId))
        .sort((a, b) => new Date(b.takenAt) - new Date(a.takenAt));
    }

    return res.json({ success: true, data: results });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Global Skill Assessment Leaderboard (inspired by CareerHub GlobalRanking)
// @route   GET /api/assessments/leaderboard
export const getGlobalLeaderboard = async (req, res) => {
  try {
    let allResults = [];
    if (isDbConnected()) {
      try {
        allResults = await AssessmentResult.find().lean();
      } catch {
        // Fallback
      }
    }
    if (allResults.length === 0) {
      allResults = mockAssessmentResults;
    }

    // Keep best score per (userId, skillTag) so retaking doesn't inflate infinite points
    const bestPerSkill = new Map();
    for (const resItem of allResults) {
      const key = `${String(resItem.userId)}::${resItem.skillTag}`;
      const prev = bestPerSkill.get(key);
      const pts = resItem.pointsEarned ?? resItem.percentage ?? 0;
      const prevPts = prev ? prev.pointsEarned ?? prev.percentage ?? 0 : -1;
      if (!prev || pts > prevPts) {
        bestPerSkill.set(key, resItem);
      }
    }

    const userStats = new Map();
    for (const item of bestPerSkill.values()) {
      const uid = String(item.userId);
      if (!userStats.has(uid)) {
        userStats.set(uid, {
          userId: uid,
          totalPoints: 0,
          assessmentsTaken: 0,
          assessmentsPassed: 0,
          percentageSum: 0,
          verifiedSkills: [],
          fastestDuration: null
        });
      }
      const stat = userStats.get(uid);
      stat.totalPoints += item.pointsEarned ?? item.percentage ?? 0;
      stat.assessmentsTaken += 1;
      stat.percentageSum += item.percentage || 0;
      if (item.passed) {
        stat.assessmentsPassed += 1;
        if (!stat.verifiedSkills.includes(item.skillTag)) {
          stat.verifiedSkills.push(item.skillTag);
        }
      }
      if (item.durationSeconds) {
        stat.fastestDuration =
          stat.fastestDuration === null
            ? item.durationSeconds
            : Math.min(stat.fastestDuration, item.durationSeconds);
      }
    }

    const leaderboard = await Promise.all(
      Array.from(userStats.values()).map(async (stat) => {
        let user = mockUsers.find((u) => String(u._id) === stat.userId);
        if (!user && isDbConnected()) {
          try {
            user = await User.findById(stat.userId).select('name email avatar').lean();
          } catch {
            // ignore
          }
        }
        let twin = mockCareerTwins.find((t) => String(t.userId) === stat.userId);
        if (!twin && isDbConnected()) {
          try {
            twin = await CareerTwin.findOne({ userId: stat.userId }).select('personal.headline personal.fullName').lean();
          } catch {
            // ignore
          }
        }
        return {
          userId: stat.userId,
          name: user?.name || twin?.personal?.fullName || 'Student',
          headline: twin?.personal?.headline || 'LinkedOut Candidate',
          avatar: user?.avatar || '',
          totalPoints: stat.totalPoints,
          assessmentsPassed: stat.assessmentsPassed,
          avgPercentage: stat.assessmentsTaken > 0 ? Math.round(stat.percentageSum / stat.assessmentsTaken) : 0,
          verifiedSkills: stat.verifiedSkills,
          fastestDuration: stat.fastestDuration,
          speedBadge: stat.fastestDuration !== null && stat.fastestDuration <= 120
        };
      })
    );

    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints || b.avgPercentage - a.avgPercentage);

    const ranked = leaderboard.map((entry, index) => ({
      rank: index + 1,
      ...entry
    }));

    return res.json({ success: true, data: ranked });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
