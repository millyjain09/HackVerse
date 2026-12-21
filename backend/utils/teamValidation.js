/**
 * Parse a hackathon's teamSize string (e.g. "2-3", "2 - 5 Members", "1-4", "4")
 * into numeric { minSize, maxSize } bounds.
 * Because individual (solo) participation is disabled, teams require at least 2 members
 * unless maxSize itself is 1.
 */
export function parseTeamSizeBounds(teamSizeStr) {
  const raw = typeof teamSizeStr === 'string' ? teamSizeStr : '';
  const nums = (raw.match(/\d+/g) || [])
    .map((n) => parseInt(n, 10))
    .filter((n) => Number.isFinite(n) && n > 0);

  if (nums.length >= 2) {
    const parsedMin = Math.min(nums[0], nums[1]);
    const parsedMax = Math.max(nums[0], nums[1]);
    const minSize = parsedMax >= 2 ? Math.max(2, parsedMin) : 1;
    return { minSize, maxSize: parsedMax };
  }

  if (nums.length === 1) {
    const parsedMax = nums[0];
    const minSize = parsedMax >= 2 ? 2 : 1;
    return { minSize, maxSize: parsedMax };
  }

  return { minSize: 2, maxSize: 4 };
}

/**
 * Evaluate whether a team is valid:
 * 1. All team members must be verified (isVerified === true).
 * 2. Total team member count must be within [minSize, maxSize].
 */
export function evaluateTeamValidity(team, hackathon = null) {
  const bounds = hackathon?.teamSize
    ? parseTeamSizeBounds(hackathon.teamSize)
    : {
        minSize: Number.isFinite(team?.minSize) && team.minSize > 0 ? Math.max(2, team.minSize) : 2,
        maxSize: Number.isFinite(team?.maxSize) && team.maxSize > 0 ? team.maxSize : 4,
      };

  const minSize = bounds.maxSize >= 2 ? Math.max(2, bounds.minSize) : bounds.minSize;
  const maxSize = Math.max(minSize, bounds.maxSize);

  const members = Array.isArray(team?.members) ? team.members : [];
  const memberCount = members.length;

  const unverifiedMembers = members
    .filter((m) => !m || typeof m !== 'object' || m.isVerified !== true)
    .map((m) =>
      m && typeof m === 'object'
        ? { id: m._id || m.id, fullName: m.fullName || m.name || 'Member', email: m.email || '' }
        : { id: m, fullName: 'Unverified Member', email: '' }
    );

  const allMembersVerified = memberCount > 0 && unverifiedMembers.length === 0;
  const isCountValid = memberCount >= minSize && memberCount <= maxSize;
  const isValid = allMembersVerified && isCountValid;

  const reasons = [];
  if (!isCountValid) {
    if (memberCount < minSize) {
      reasons.push(`Needs at least ${minSize} members (currently ${memberCount}/${maxSize}).`);
    } else if (memberCount > maxSize) {
      reasons.push(`Exceeds maximum team size of ${maxSize} (currently ${memberCount}).`);
    }
  }
  if (!allMembersVerified) {
    reasons.push(
      memberCount === 0
        ? 'Team has no verified members.'
        : `${unverifiedMembers.length} team member(s) not verified.`
    );
  }

  return {
    isValid,
    allMembersVerified,
    isCountValid,
    memberCount,
    minSize,
    maxSize,
    unverifiedCount: unverifiedMembers.length,
    unverifiedMembers,
    reasons,
  };
}
