// Single source of truth for Career Twin completion, Smart Matching, and Eligibility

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

const BRANCH_ALIASES = {
  cse: ['cse', 'computer science', 'computer science & engineering', 'computer engineering', 'cs'],
  it: ['it', 'information technology', 'information science'],
  ece: ['ece', 'electronics', 'electronics & communication', 'electronics and communication'],
  electrical: ['electrical', 'eee', 'electrical engineering', 'electrical & electronics']
};

const branchMatches = (studentBranch = '', allowedBranch = '') => {
  const s = normalize(studentBranch);
  const a = normalize(allowedBranch);
  if (!a) return true;
  if (a.includes('any') || a.includes('all')) return true;
  if (!s) return false;
  if (s.includes(a) || a.includes(s)) return true;

  for (const aliases of Object.values(BRANCH_ALIASES)) {
    const allowedInGroup = aliases.some((alias) => a === alias || a.includes(alias));
    const studentInGroup = aliases.some((alias) => s === alias || s.includes(alias));
    if (allowedInGroup && studentInGroup) return true;
  }
  return false;
};

export const calculateMatchBreakdown = (twin, job) => {
  if (!twin || !job) {
    return {
      score: 0,
      matchedRequired: [],
      missingRequired: [...(job?.requiredSkills || [])],
      matchedPreferred: [],
      missingPreferred: [...(job?.preferredSkills || [])],
      verifiedMatches: [],
      summary: 'Complete your Career Twin to see skill match details.'
    };
  }

  const studentSkillsMap = new Map();
  for (const skill of twin.skills || []) {
    if (skill?.name) {
      studentSkillsMap.set(normalize(skill.name), Boolean(skill.verified));
    }
  }

  // Also include project technologies as unverified skills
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

  const matchedRequired = [];
  const missingRequired = [];
  const verifiedMatches = [];

  let reqScore = 75;
  if (required.length > 0) {
    let matchedWeight = 0;
    for (const reqSkill of required) {
      const key = normalize(reqSkill);
      if (studentSkillsMap.has(key)) {
        const isVerified = studentSkillsMap.get(key);
        matchedRequired.push(reqSkill);
        if (isVerified) verifiedMatches.push(reqSkill);
        matchedWeight += isVerified ? 1.05 : 0.95;
      } else {
        missingRequired.push(reqSkill);
      }
    }
    reqScore = Math.min(1, matchedWeight / required.length) * 75;
  }

  const matchedPreferred = [];
  const missingPreferred = [];
  let prefScore = 25;
  if (preferred.length > 0) {
    let matchedPref = 0;
    for (const prefSkill of preferred) {
      const key = normalize(prefSkill);
      if (studentSkillsMap.has(key)) {
        matchedPreferred.push(prefSkill);
        if (studentSkillsMap.get(key) && !verifiedMatches.includes(prefSkill)) {
          verifiedMatches.push(prefSkill);
        }
        matchedPref += 1;
      } else {
        missingPreferred.push(prefSkill);
      }
    }
    prefScore = Math.min(1, matchedPref / preferred.length) * 25;
  }

  const score = Math.round(Math.min(100, reqScore + prefScore));
  const summary = `${matchedRequired.length}/${required.length} required skills${
    preferred.length > 0 ? ` and ${matchedPreferred.length}/${preferred.length} preferred skills` : ''
  } matched${verifiedMatches.length > 0 ? ` (${verifiedMatches.length} verified)` : ''}.`;

  return {
    score,
    matchedRequired,
    missingRequired,
    matchedPreferred,
    missingPreferred,
    verifiedMatches,
    summary
  };
};

export const calculateMatchScore = (twin, job) => calculateMatchBreakdown(twin, job).score;

export const checkEligibility = (twin, job) => {
  const criteria = job?.eligibilityCriteria;
  if (!criteria || !twin) {
    return { eligible: true, reasons: [] };
  }

  const reasons = [];
  const eduList = twin.education || [];

  // 1. Minimum CGPA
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

  // 2. Allowed Branches
  if (Array.isArray(criteria.allowedBranches) && criteria.allowedBranches.length > 0 && eduList.length > 0) {
    const allowsAll = criteria.allowedBranches.some(
      (b) => normalize(b).includes('any') || normalize(b).includes('all')
    );
    if (!allowsAll) {
      const hasBranchMatch = eduList.some((edu) =>
        criteria.allowedBranches.some((allowed) => branchMatches(edu.fieldOfStudy, allowed))
      );
      if (!hasBranchMatch) {
        reasons.push(`Eligible branches: ${criteria.allowedBranches.join(', ')}`);
      }
    }
  }

  // 3. Graduation Years
  if (Array.isArray(criteria.graduationYears) && criteria.graduationYears.length > 0 && eduList.length > 0) {
    const hasYearMatch = eduList.some((edu) =>
      criteria.graduationYears.some((yr) => String(edu.endYear || '').includes(String(yr)))
    );
    if (!hasYearMatch) {
      reasons.push(`Eligible graduation batches: ${criteria.graduationYears.join(', ')}`);
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons
  };
};
