// Domain calculation helpers for Career Twin completion, Smart Matching, and Eligibility

export const calculateProfileCompletion = (twin) => {
  if (!twin) return 0;
  let score = 0;
  if (twin.personal?.fullName && twin.personal?.headline && twin.personal?.bio) score += 20;
  if (Array.isArray(twin.education) && twin.education.length > 0) score += 20;
  if (Array.isArray(twin.skills) && twin.skills.length >= 3) score += 20;
  if (Array.isArray(twin.projects) && twin.projects.length >= 1) score += 20;
  if (Array.isArray(twin.experience) && twin.experience.length >= 1) score += 10;
  if (Array.isArray(twin.preferences?.targetRoles) && twin.preferences.targetRoles.length > 0) score += 10;
  return Math.min(100, score);
};

const normalize = (value = '') => String(value).trim().toLowerCase();

export const calculateMatchScore = (twin, job) => {
  if (!twin || !job) return 0;

  const studentSkillsMap = new Map();
  for (const skill of twin.skills || []) {
    if (skill?.name) {
      studentSkillsMap.set(normalize(skill.name), Boolean(skill.verified));
    }
  }

  // Also infer tech keywords from project technologies
  for (const project of twin.projects || []) {
    for (const tech of project.technologies || []) {
      const key = normalize(tech);
      if (key && !studentSkillsMap.has(key)) {
        studentSkillsMap.set(key, false);
      }
    }
  }

  const required = job.requiredSkills || [];
  const preferred = job.preferredSkills || [];

  if (required.length === 0 && preferred.length === 0) return 85;

  let reqScore = 0;
  if (required.length > 0) {
    let matched = 0;
    for (const reqSkill of required) {
      const key = normalize(reqSkill);
      if (studentSkillsMap.has(key)) {
        // Verified skills earn full weight + tiny boost capped at 1
        matched += studentSkillsMap.get(key) ? 1.05 : 0.95;
      }
    }
    reqScore = Math.min(1, matched / required.length) * 75;
  } else {
    reqScore = 75;
  }

  let prefScore = 0;
  if (preferred.length > 0) {
    let matchedPref = 0;
    for (const prefSkill of preferred) {
      if (studentSkillsMap.has(normalize(prefSkill))) {
        matchedPref += 1;
      }
    }
    prefScore = Math.min(1, matchedPref / preferred.length) * 25;
  } else {
    prefScore = 25;
  }

  return Math.round(Math.min(100, reqScore + prefScore));
};

export const checkEligibility = (twin, job) => {
  const criteria = job?.eligibilityCriteria;
  if (!criteria || !twin) {
    return { eligible: true, reasons: [] };
  }

  const reasons = [];
  const eduList = twin.education || [];

  // Parse highest CGPA if present (supports "8.84 CGPA" or "8.84")
  if (criteria.minCgpa && eduList.length > 0) {
    const cgpaValues = eduList
      .map((edu) => {
        const str = String(edu.grade || '');
        if (str.includes('%')) {
          const pct = parseFloat(str);
          return Number.isFinite(pct) ? pct / 10 : null;
        }
        const num = parseFloat(str);
        return Number.isFinite(num) && num <= 10 ? num : null;
      })
      .filter((v) => v !== null);

    if (cgpaValues.length > 0) {
      const bestCgpa = Math.max(...cgpaValues);
      if (bestCgpa < criteria.minCgpa) {
        reasons.push(`Minimum CGPA required is ${criteria.minCgpa} (yours: ${bestCgpa.toFixed(2)})`);
      }
    }
  }

  // Check graduation year if set
  if (Array.isArray(criteria.graduationYears) && criteria.graduationYears.length > 0 && eduList.length > 0) {
    const hasYearMatch = eduList.some((edu) =>
      criteria.graduationYears.some((yr) => String(edu.endYear || '').includes(String(yr)))
    );
    if (!hasYearMatch) {
      reasons.push(`Eligible graduation years: ${criteria.graduationYears.join(', ')}`);
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons
  };
};
