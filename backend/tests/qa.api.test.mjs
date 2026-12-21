import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import { seedDatabase } from '../scripts/seedAll.js';
import User from '../models/User.js';
import Hackathon from '../models/Hackathon.js';
import Team from '../models/Team.js';
import Submission from '../models/Submission.js';
import Announcement from '../models/Announcement.js';
import Otp from '../models/Otp.js';

let mongod;
let server;
let baseUrl;

// Helper for JSON HTTP calls
async function apiCall(path, { method = 'GET', body, token, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (cookie) headers['Cookie'] = cookie;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });

  const setCookie = res.headers.get('set-cookie');
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, data: json, headers: res.headers, setCookie };
}

let adminToken = '';
let participantToken = '';
let participantUser = null;
let participant2Token = '';
let participant2User = null;
let judgeToken = '';
let judgeUser = null;
let pendingJudgeUser = null;

describe('Codways Hackathon Portal - Isolated API, Security & Workflow QA Suite', () => {
  before(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'qa-isolated-jwt-secret-2026';
    process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

    mongod = await MongoMemoryServer.create({
      binary: { version: '4.4.29' },
      instance: { dbName: 'codways_qa_isolated' },
    });
    await mongoose.connect(mongod.getUri());
    await seedDatabase();

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Login seeded users
    const adminLogin = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@hackathon.com', password: process.env.ADMIN_PASSWORD || 'Admin@2345' },
    });
    assert.equal(adminLogin.status, 200, 'Seeded admin must log in');
    adminToken = adminLogin.data.data.token;

    const p1Login = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'aarav.sharma@mail.com', password: 'User@2026_password' },
    });
    assert.equal(p1Login.status, 200, 'Seeded participant 1 must log in');
    participantToken = p1Login.data.data.token;
    participantUser = p1Login.data.data;

    const p2Login = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'emily.chen@mail.com', password: 'User@2026_password' },
    });
    assert.equal(p2Login.status, 200, 'Seeded participant 2 must log in');
    participant2Token = p2Login.data.data.token;
    participant2User = p2Login.data.data;

    const jLogin = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'sarah.johnson@devdash.io', password: 'Judge@2026_password' },
    });
    assert.equal(jLogin.status, 200, 'Seeded approved judge must log in');
    judgeToken = jLogin.data.data.token;
    judgeUser = jLogin.data.data;

    pendingJudgeUser = await User.findOne({ email: 'david.kim@web3judges.net' });
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  // =========================================================================
  // 1. HEALTH & AUTHENTICATION & VALIDATION
  // =========================================================================
  describe('1. Authentication, Validation & Session Management', () => {
    it('GET / returns API health status', async () => {
      const res = await apiCall('/');
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
    });

    it('POST /api/auth/signup rejects invalid inputs and privilege escalation (role=admin)', async () => {
      const weakPass = await apiCall('/api/auth/signup', {
        method: 'POST',
        body: {
          fullName: 'Ab',
          email: 'not-an-email',
          password: '123',
          confirmPassword: '456',
          role: 'admin',
        },
      });
      assert.equal(weakPass.status, 400);
      assert.equal(weakPass.data.success, false);
      assert.ok(Array.isArray(weakPass.data.errors));
      assert.ok(weakPass.data.errors.length >= 4);
    });

    it('POST /api/auth/signup creates participant and rejects duplicate email (409)', async () => {
      const payload = {
        fullName: 'QA Student',
        email: 'qa.student@example.com',
        password: 'QaPassword@2026',
        confirmPassword: 'QaPassword@2026',
        role: 'participant',
      };
      const createRes = await apiCall('/api/auth/signup', { method: 'POST', body: payload });
      assert.equal(createRes.status, 201);
      assert.equal(createRes.data.data.role, 'participant');
      assert.equal(createRes.data.data.status, 'active');

      const dupRes = await apiCall('/api/auth/signup', { method: 'POST', body: payload });
      assert.equal(dupRes.status, 409);
    });

    it('POST /api/auth/signup creates judge as pending and blocks login until approved', async () => {
      const signupRes = await apiCall('/api/auth/signup', {
        method: 'POST',
        body: {
          fullName: 'QA Judge Pending',
          email: 'qa.judge@example.com',
          password: 'QaPassword@2026',
          confirmPassword: 'QaPassword@2026',
          role: 'judge',
        },
      });
      assert.equal(signupRes.status, 201);
      assert.equal(signupRes.data.data.status, 'pending');

      const loginRes = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'qa.judge@example.com', password: 'QaPassword@2026' },
      });
      assert.equal(loginRes.status, 403);
    });

    it('POST /api/auth/login rejects wrong password and sets HttpOnly cookie on success', async () => {
      const bad = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'aarav.sharma@mail.com', password: 'WrongPassword1!' },
      });
      assert.equal(bad.status, 401);

      const ok = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'aarav.sharma@mail.com', password: 'User@2026_password' },
      });
      assert.equal(ok.status, 200);
      assert.ok(ok.setCookie && ok.setCookie.includes('token='), 'Must set HttpOnly token cookie');
    });

    it('GET /api/auth/me requires valid JWT and rejects missing/tampered tokens', async () => {
      const noAuth = await apiCall('/api/auth/me');
      assert.equal(noAuth.status, 401);

      const badAuth = await apiCall('/api/auth/me', { token: 'invalid.jwt.token' });
      assert.equal(badAuth.status, 401);

      const okAuth = await apiCall('/api/auth/me', { token: participantToken });
      assert.equal(okAuth.status, 200);
      assert.equal(okAuth.data.data.email, 'aarav.sharma@mail.com');
    });

    it('PUT /api/auth/profile updates participant profile fields and persists in DB', async () => {
      const upd = await apiCall('/api/auth/profile', {
        method: 'PUT',
        token: participantToken,
        body: {
          fullName: 'Aarav Sharma QA',
          college: 'IIT Bombay',
          course: 'M.Tech AI',
          location: 'Mumbai, India',
          skills: ['React', 'Node.js', 'Playwright'],
        },
      });
      assert.equal(upd.status, 200);
      assert.equal(upd.data.data.fullName, 'Aarav Sharma QA');
      assert.equal(upd.data.data.college, 'IIT Bombay');
      assert.deepEqual(upd.data.data.skills, ['React', 'Node.js', 'Playwright']);

      // Restore original name
      await apiCall('/api/auth/profile', {
        method: 'PUT',
        token: participantToken,
        body: { fullName: 'Aarav Sharma' },
      });
    });

    it('POST /api/auth/logout clears cookie even without an active token', async () => {
      const res = await apiCall('/api/auth/logout', { method: 'POST' });
      assert.equal(res.status, 200);
    });

    it('Suspended user cannot log in or use existing token', async () => {
      const suspUser = await User.create({
        fullName: 'Suspended QA User',
        email: 'suspended.qa@example.com',
        password: 'QaPassword@2026',
        role: 'participant',
        status: 'active',
      });
      const loginBefore = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'suspended.qa@example.com', password: 'QaPassword@2026' },
      });
      assert.equal(loginBefore.status, 200);
      const userTok = loginBefore.data.data.token;

      // Admin suspends user
      const suspendRes = await apiCall(`/api/admin/users/${suspUser._id}/status`, {
        method: 'PATCH',
        token: adminToken,
        body: { status: 'suspended' },
      });
      assert.equal(suspendRes.status, 200);

      // Login must be blocked (403)
      const loginAfter = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'suspended.qa@example.com', password: 'QaPassword@2026' },
      });
      assert.equal(loginAfter.status, 403, 'Suspended user must not be allowed to log in');

      // Existing token must also be blocked (403)
      const meAfter = await apiCall('/api/auth/me', { token: userTok });
      assert.equal(meAfter.status, 403, 'Suspended user token must be rejected');
    });

    it('OAuth start remembers allowlisted origin (e.g. 5174) and ignores untrusted origins', async () => {
      const okRes = await fetch(`${baseUrl}/api/auth/github?origin=${encodeURIComponent('http://localhost:5174')}`, {
        redirect: 'manual',
      });
      assert.equal(okRes.status, 302);
      const okCookie = okRes.headers.get('set-cookie') || '';
      assert.match(okCookie, /oauth_client_origin=http%3A%2F%2Flocalhost%3A5174/);

      const evilRes = await fetch(`${baseUrl}/api/auth/github?origin=${encodeURIComponent('https://evil.example')}`, {
        redirect: 'manual',
      });
      assert.equal(evilRes.status, 302);
      const evilCookie = evilRes.headers.get('set-cookie') || '';
      assert.match(evilCookie, /oauth_client_origin=http%3A%2F%2Flocalhost%3A5173/);
    });
  });

  // =========================================================================
  // 2. AUTHORIZATION & SECURITY BOUNDARIES (RBAC)
  // =========================================================================
  describe('2. Authorization & Security Boundaries (RBAC / IDOR)', () => {
    it('Rejects unauthenticated & non-admin access to /api/admin/*', async () => {
      const unauth = await apiCall('/api/admin/dashboard');
      assert.equal(unauth.status, 401);

      const asPart = await apiCall('/api/admin/users', { token: participantToken });
      assert.equal(asPart.status, 403);

      const asJudge = await apiCall('/api/admin/judges', { token: judgeToken });
      assert.equal(asJudge.status, 403);
    });

    it('Rejects unauthenticated & non-admin hackathon creation/update/delete', async () => {
      const hack = await Hackathon.findOne();
      const unauthPost = await apiCall('/api/hackathons', {
        method: 'POST',
        body: { name: 'Hacked Event', startDate: '2026-12-20', endDate: '2026-12-25', registrationDeadline: '2026-12-19' },
      });
      assert.equal(unauthPost.status, 401, 'Unauthenticated POST /api/hackathons must return 401');

      const partPost = await apiCall('/api/hackathons', {
        method: 'POST',
        token: participantToken,
        body: { name: 'Participant Event', startDate: '2026-12-20', endDate: '2026-12-25', registrationDeadline: '2026-12-19' },
      });
      assert.equal(partPost.status, 403, 'Participant POST /api/hackathons must return 403');

      const partPut = await apiCall(`/api/hackathons/${hack._id}`, {
        method: 'PUT',
        token: participantToken,
        body: { prize: '$0' },
      });
      assert.equal(partPut.status, 403, 'Participant PUT /api/hackathons/:id must return 403');

      const partDel = await apiCall(`/api/hackathons/${hack._id}`, {
        method: 'DELETE',
        token: judgeToken,
      });
      assert.equal(partDel.status, 403, 'Judge DELETE /api/hackathons/:id must return 403');
    });

    it('Rejects unauthenticated & non-admin announcement create/publish/delete', async () => {
      const ann = await Announcement.findOne();
      const unauth = await apiCall('/api/announcements', {
        method: 'POST',
        body: { title: 'Spoof', body: 'Hack' },
      });
      assert.equal(unauth.status, 401);

      const partPost = await apiCall('/api/announcements', {
        method: 'POST',
        token: participantToken,
        body: { title: 'Spoof', body: 'Hack' },
      });
      assert.equal(partPost.status, 403);

      const partPub = await apiCall(`/api/announcements/${ann._id}/publish`, {
        method: 'PATCH',
        token: participantToken,
      });
      assert.equal(partPub.status, 403);

      const partDel = await apiCall(`/api/announcements/${ann._id}`, {
        method: 'DELETE',
        token: judgeToken,
      });
      assert.equal(partDel.status, 403);
    });

    it('Enforces RBAC on submission scoring, status updates, and listing', async () => {
      const sub = await Submission.findOne();

      // Unauthenticated cannot score or change status
      const unauthScore = await apiCall(`/api/submissions/${sub._id}/score`, {
        method: 'PATCH',
        body: { innovation: 25, uiUx: 25, techStack: 25, feasibility: 25 },
      });
      assert.equal(unauthScore.status, 401);

      // Participant cannot score their own/others submission
      const partScore = await apiCall(`/api/submissions/${sub._id}/score`, {
        method: 'PATCH',
        token: participantToken,
        body: { innovation: 25, uiUx: 25, techStack: 25, feasibility: 25 },
      });
      assert.equal(partScore.status, 403, 'Participant must not be allowed to score submissions');

      // Participant cannot change submission status
      const partStatus = await apiCall(`/api/submissions/${sub._id}/status`, {
        method: 'PATCH',
        token: participantToken,
        body: { status: 'Accepted' },
      });
      assert.equal(partStatus.status, 403, 'Participant must not be allowed to accept submissions');
    });

    it('Requires auth and prevents IDOR spoofing on /api/team/*', async () => {
      const hack = await Hackathon.findOne({ status: { $in: ['Upcoming', 'Ongoing'] } });
      const unauth = await apiCall('/api/team/create', {
        method: 'POST',
        body: { name: 'UnauthTeam', hackathonId: hack._id, leaderId: participantUser._id },
      });
      assert.equal(unauth.status, 401);

      // Participant 1 trying to fetch Participant 2's teams should be rejected (or scoped)
      const idorTeams = await apiCall(`/api/team/user/${participant2User._id}`, {
        token: participantToken,
      });
      assert.equal(idorTeams.status, 403, 'User should not list another user teams');
    });
  });

  // =========================================================================
  // 3. HACKATHONS CRUD & EDGE CASES
  // =========================================================================
  describe('3. Hackathons CRUD & Validation', () => {
    let createdHackId = null;

    it('GET /api/hackathons returns seeded hackathons and handles malformed/missing IDs cleanly', async () => {
      const list = await apiCall('/api/hackathons');
      assert.equal(list.status, 200);
      assert.ok(Array.isArray(list.data) && list.data.length >= 4);

      const badId = await apiCall('/api/hackathons/not-a-valid-id');
      assert.ok(badId.status === 400 || badId.status === 404, `Expected 400/404 for invalid ID, got ${badId.status}`);

      const missingId = await apiCall(`/api/hackathons/${new mongoose.Types.ObjectId()}`);
      assert.equal(missingId.status, 404);
    });

    it('POST /api/hackathons validates dates (endDate >= startDate) and creates hackathon as admin', async () => {
      const invalidDates = await apiCall('/api/hackathons', {
        method: 'POST',
        token: adminToken,
        body: {
          name: 'Invalid Dates Event',
          startDate: '2027-05-10',
          endDate: '2027-05-01',
          registrationDeadline: '2027-05-05',
        },
      });
      assert.equal(invalidDates.status, 400, 'endDate before startDate must return 400');

      const createRes = await apiCall('/api/hackathons', {
        method: 'POST',
        token: adminToken,
        body: {
          name: 'QA Active Sprint 2027',
          startDate: '2027-02-01',
          endDate: '2027-02-20',
          registrationDeadline: '2027-01-25',
          mode: 'Online',
          location: 'Global Virtual',
          prize: '$50,000 USD',
          teamSize: '1 - 4 Members',
          tags: ['AI/ML', 'Cloud'],
          overview: 'QA testing active sprint.',
          objectives: ['Build reliable systems'],
          benefits: ['Cash prizes', 'Mentorship'],
          stages: [{ title: 'Round 1', date: 'Feb 10', description: 'MVP' }],
          organizers: [{ name: 'QA Org', role: 'Host', email: 'qa@codways.com' }],
          status: 'Upcoming',
        },
      });
      assert.equal(createRes.status, 201);
      createdHackId = createRes.data._id;
      assert.equal(createRes.data.name, 'QA Active Sprint 2027');
    });

    it('PUT /api/hackathons/:id updates hackathon and DELETE removes it', async () => {
      const upd = await apiCall(`/api/hackathons/${createdHackId}`, {
        method: 'PUT',
        token: adminToken,
        body: { prize: '$60,000 USD', status: 'Ongoing' },
      });
      assert.equal(upd.status, 200);
      assert.equal(upd.data.prize, '$60,000 USD');

      const del = await apiCall(`/api/hackathons/${createdHackId}`, {
        method: 'DELETE',
        token: adminToken,
      });
      assert.equal(del.status, 200);

      const verifyGone = await apiCall(`/api/hackathons/${createdHackId}`);
      assert.equal(verifyGone.status, 404);
    });
  });

  // =========================================================================
  // 4. INTERCONNECTED WORKFLOW: REGISTRATION + OTP + TEAMS + SUBMISSIONS + JUDGING
  // =========================================================================
  describe('4. End-to-End API Workflows (Hackathon -> Registration/OTP -> Team -> Submission -> Judge -> Certificate)', () => {
    let activeHack = null;
    let squadTeam = null;
    let createdSubmission = null;

    before(async () => {
      // Create a guaranteed future active hackathon for workflows
      const res = await apiCall('/api/hackathons', {
        method: 'POST',
        token: adminToken,
        body: {
          name: 'Codways QA Championship 2027',
          startDate: '2027-03-01',
          endDate: '2027-03-20',
          registrationDeadline: '2027-02-28',
          mode: 'Hybrid',
          location: 'Remote',
          prize: '$30,000 USD',
          teamSize: '2 - 2 Members',
          tags: ['AI/ML', 'Open Innovation'],
          overview: 'Future hackathon for QA workflow verification.',
          status: 'Upcoming',
        },
      });
      assert.equal(res.status, 201);
      activeHack = res.data;
    });

    it('OTP Registration Workflow: disables individual mode, maps create->LEADER and join->MEMBER, enforces 60s expiry & team validity', async () => {
      // Unauthenticated send-otp and register rejected (401)
      const unauthOtp = await apiCall('/api/send-otp', { method: 'POST', body: { email: 'x@example.com' } });
      assert.equal(unauthOtp.status, 401);

      const unauthReg = await apiCall('/api/register', { method: 'POST', body: { otp: '123456' } });
      assert.equal(unauthReg.status, 401);

      // Missing/invalid email rejected (400)
      const noEmail = await apiCall('/api/send-otp', { method: 'POST', token: participantToken, body: {} });
      assert.equal(noEmail.status, 400);

      // Individual registration is disabled (400)
      const soloRejected = await apiCall('/api/register', {
        method: 'POST',
        token: participantToken,
        body: {
          hackathonId: activeHack._id,
          hackathonName: activeHack.name,
          registrationType: 'individual',
          otp: '123456',
          personalDetails: { name: 'Solo QA', email: 'solo.qa@example.com' },
        },
      });
      assert.equal(soloRejected.status, 400);

      // Test create + join verified OTP workflow
      const leaderEmail = 'leader.qa@example.com';
      await apiCall('/api/auth/signup', {
        method: 'POST',
        body: {
          fullName: 'Leader QA',
          email: leaderEmail,
          password: 'QaPassword@2026',
          confirmPassword: 'QaPassword@2026',
          role: 'participant',
        },
      });
      const leaderLogin = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: leaderEmail, password: 'QaPassword@2026' },
      });
      const leaderToken = leaderLogin.data.data.token;
      const leaderUserId = leaderLogin.data.data._id;

      // Unverified user cannot create a team directly (403)
      const unverifiedTeam = await apiCall('/api/team/create', {
        method: 'POST',
        token: leaderToken,
        body: { name: 'Unverified Squad', hackathonId: activeHack._id, leaderId: leaderUserId },
      });
      assert.equal(unverifiedTeam.status, 403);

      // Cross-user email OTP attempt blocked (403)
      const crossUserOtp = await apiCall('/api/send-otp', {
        method: 'POST',
        token: leaderToken,
        body: { email: 'aarav.sharma@mail.com', hackathonId: activeHack._id },
      });
      assert.equal(crossUserOtp.status, 403);

      const otpRes = await apiCall('/api/send-otp', {
        method: 'POST',
        token: leaderToken,
        body: { email: leaderEmail, hackathonId: activeHack._id },
      });
      assert.equal(otpRes.status, 200);
      assert.equal(otpRes.data.expiresInSeconds, 60);
      const otpDoc = await Otp.findOne({ email: leaderEmail });
      assert.ok(otpDoc?.otp, 'OTP must be stored in DB');

      // Bad OTP rejected
      const badReg = await apiCall('/api/register', {
        method: 'POST',
        token: leaderToken,
        body: {
          userId: leaderUserId,
          hackathonId: activeHack._id,
          hackathonName: activeHack.name,
          registrationType: 'create',
          otp: '000000',
          personalDetails: { name: 'Leader QA', email: leaderEmail, college: 'NIT', course: 'CS', location: 'Delhi' },
          teamDetails: { teamName: 'QA OTP Squad', skills: 'React, Node' },
        },
      });
      assert.equal(badReg.status, 400);

      // Valid OTP succeeds and maps 'create' -> 'LEADER' (1 member = Incomplete/Invalid until 2nd verified member joins)
      const okReg = await apiCall('/api/register', {
        method: 'POST',
        token: leaderToken,
        body: {
          userId: leaderUserId,
          hackathonId: activeHack._id,
          hackathonName: activeHack.name,
          registrationType: 'create',
          otp: otpDoc.otp,
          personalDetails: { name: 'Leader QA', email: leaderEmail, college: 'NIT', course: 'CS', location: 'Delhi' },
          teamDetails: { teamName: 'QA OTP Squad', skills: 'React, Node' },
        },
      });
      assert.equal(okReg.status, 201);
      assert.equal(okReg.data.user.participationType, 'LEADER');
      assert.equal(okReg.data.user.isVerified, true);
      assert.equal(okReg.data.team.validation.isValid, false);
      const otpSquadInvite = okReg.data.team.inviteCode;

      // 1-member team cannot submit a project yet (400)
      const underSizedSub = await apiCall('/api/submissions', {
        method: 'POST',
        token: leaderToken,
        body: {
          projectName: 'Incomplete Team Project',
          hackathonId: activeHack._id,
          teamId: okReg.data.team._id,
        },
      });
      assert.equal(underSizedSub.status, 400);

      // Duplicate OTP replay rejected
      const replay = await apiCall('/api/register', {
        method: 'POST',
        token: leaderToken,
        body: {
          userId: leaderUserId,
          hackathonId: activeHack._id,
          hackathonName: activeHack.name,
          registrationType: 'create',
          otp: otpDoc.otp,
          personalDetails: { name: 'Leader QA', email: leaderEmail, college: 'NIT', course: 'CS', location: 'Delhi' },
          teamDetails: { teamName: 'QA OTP Squad', skills: 'React, Node' },
        },
      });
      assert.equal(replay.status, 400);

      // Duplicate registration send-otp blocked for same hackathon
      const dupOtp = await apiCall('/api/send-otp', {
        method: 'POST',
        token: leaderToken,
        body: { email: leaderEmail, hackathonId: activeHack._id },
      });
      assert.equal(dupOtp.status, 400);

      // 2nd user verifies via OTP with registrationType: 'join' -> maps to 'MEMBER' and makes team valid (2/2)
      const memberEmail = 'member.qa@example.com';
      await apiCall('/api/auth/signup', {
        method: 'POST',
        body: {
          fullName: 'Member QA',
          email: memberEmail,
          password: 'QaPassword@2026',
          confirmPassword: 'QaPassword@2026',
          role: 'participant',
        },
      });
      const memberLogin = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: memberEmail, password: 'QaPassword@2026' },
      });
      const memberToken = memberLogin.data.data.token;
      await apiCall('/api/send-otp', {
        method: 'POST',
        token: memberToken,
        body: { email: memberEmail, hackathonId: activeHack._id },
      });
      const mOtpDoc = await Otp.findOne({ email: memberEmail });
      const joinReg = await apiCall('/api/register', {
        method: 'POST',
        token: memberToken,
        body: {
          hackathonId: activeHack._id,
          hackathonName: activeHack.name,
          registrationType: 'join',
          otp: mOtpDoc.otp,
          personalDetails: { name: 'Member QA', email: memberEmail, college: 'IIT', course: 'CS', location: 'Mumbai' },
          teamDetails: { inviteCode: otpSquadInvite.toLowerCase(), skills: 'Python' },
        },
      });
      assert.equal(joinReg.status, 201);
      assert.equal(joinReg.data.user.participationType, 'MEMBER');
      assert.equal(joinReg.data.team.validation.isValid, true);
      assert.equal(joinReg.data.team.validation.memberCount, 2);
    });

    it('Team Creation & Joining Workflow: rejects expired hackathons, creates squad, joins via case-insensitive inviteCode, enforces maxSize', async () => {
      const expiredHack = await Hackathon.findOne({ name: 'Build Beyond Limits 2025' });
      const expRes = await apiCall('/api/team/create', {
        method: 'POST',
        token: participantToken,
        body: {
          name: 'Expired Squad',
          hackathonId: expiredHack._id,
          hackathonName: expiredHack.name,
          leaderId: participantUser._id,
        },
      });
      assert.equal(expRes.status, 400, 'Cannot create team for expired hackathon');

      // Create team for active future hackathon with maxSize=2
      const createTeam = await apiCall('/api/team/create', {
        method: 'POST',
        token: participantToken,
        body: {
          name: 'QA Avengers',
          hackathonName: activeHack.name,
          leaderId: participantUser._id,
          maxSize: 2,
        },
      });
      assert.equal(createTeam.status, 201);
      squadTeam = createTeam.data.team;
      assert.match(squadTeam.inviteCode, /^CW\d{4}$/);

      // Participant 1 duplicate join rejected
      const selfJoin = await apiCall('/api/team/join', {
        method: 'POST',
        token: participantToken,
        body: { inviteCode: squadTeam.inviteCode.toLowerCase(), userId: participantUser._id },
      });
      assert.equal(selfJoin.status, 400);

      // Participant 2 joins using lowercase invite code -> fills maxSize=2 -> status becomes 'Complete'
      const p2Join = await apiCall('/api/team/join', {
        method: 'POST',
        token: participant2Token,
        body: { inviteCode: squadTeam.inviteCode.toLowerCase(), userId: participant2User._id },
      });
      assert.equal(p2Join.status, 200);
      assert.equal(p2Join.data.team.status, 'Complete');
      assert.equal(p2Join.data.team.members.length, 2);

      // Verify user.teams updated for both users
      const p2Db = await User.findById(participant2User._id);
      assert.ok(p2Db.teams.some(t => t.toString() === squadTeam._id));

      // 3rd user joining full team rejected
      const thirdLogin = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'rohan.gupta@mail.com', password: 'User@2026_password' },
      });
      assert.equal(thirdLogin.status, 200);
      const fullJoin = await apiCall('/api/team/join', {
        method: 'POST',
        token: thirdLogin.data.data.token,
        body: { inviteCode: squadTeam.inviteCode, userId: thirdLogin.data.data._id },
      });
      assert.equal(fullJoin.status, 400);

      // Team workspace lookup works and invalid ID returns 404
      const ws = await apiCall(`/api/team/${squadTeam._id}`, { token: participantToken });
      assert.equal(ws.status, 200);
      assert.equal(ws.data.hasTeam, true);
      assert.equal(ws.data.team.members.length, 2);

      const badWs = await apiCall('/api/team/invalid-id', { token: participantToken });
      assert.equal(badWs.status, 404);
    });

    it('Submission & Judge Evaluation Workflow: submit project -> judge scores -> participant sees score & feedback -> admin updates status', async () => {
      // Missing title rejected
      const badSub = await apiCall('/api/submissions', {
        method: 'POST',
        token: participantToken,
        body: { problem: 'No title' },
      });
      assert.equal(badSub.status, 400);

      // Valid submission
      const subRes = await apiCall('/api/submissions', {
        method: 'POST',
        token: participantToken,
        body: {
          projectName: 'QA Sentinel',
          tagline: 'Automated verification engine',
          problem: 'Manual QA misses regressions.',
          solution: 'Isolated E2E and API verification.',
          techStack: 'Node.js, React, MongoDB',
          frontendRepo: 'https://github.com/qa/sentinel-fe',
          backendRepo: 'https://github.com/qa/sentinel-be',
          liveUrl: 'https://qa-sentinel.example.com',
          videoLink: 'https://youtube.com/watch?v=qa',
          hackathonId: activeHack._id,
          hackathonName: activeHack.name,
          teamId: squadTeam._id,
          teamName: squadTeam.name,
          userId: participantUser._id,
        },
      });
      assert.equal(subRes.status, 201);
      createdSubmission = subRes.data.submission;
      assert.equal(createdSubmission.status, 'Submitted');

      // Participant 2 (team member!) sees the team submission via /api/submissions/user/:userId
      const p2Subs = await apiCall(`/api/submissions/user/${participant2User._id}`, {
        token: participant2Token,
      });
      assert.equal(p2Subs.status, 200);
      assert.ok(p2Subs.data.some(s => s.id === createdSubmission._id));

      // Judge rejects out-of-range scores (> 25)
      const invalidScore = await apiCall(`/api/submissions/${createdSubmission._id}/score`, {
        method: 'PATCH',
        token: judgeToken,
        body: { scores: { innovation: 50, uiUx: 20, techStack: 20, feasibility: 20 }, feedback: 'Too high' },
      });
      assert.equal(invalidScore.status, 400, 'Rubric scores > 25 must be rejected');

      // Judge submits valid evaluation
      const scoreRes = await apiCall(`/api/submissions/${createdSubmission._id}/score`, {
        method: 'PATCH',
        token: judgeToken,
        body: {
          scores: { innovation: 24, uiUx: 22, techStack: 23, feasibility: 21 },
          feedback: 'Strong test isolation and coverage.',
        },
      });
      assert.equal(scoreRes.status, 200);
      assert.equal(scoreRes.data.submission.scores.totalScore, 90);
      assert.equal(scoreRes.data.submission.status, 'Under Review');

      // Admin shortlists submission
      const statusRes = await apiCall(`/api/submissions/${createdSubmission._id}/status`, {
        method: 'PATCH',
        token: adminToken,
        body: { status: 'Shortlisted' },
      });
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.data.status, 'Shortlisted');

      // Invalid status rejected
      const badStatus = await apiCall(`/api/submissions/${createdSubmission._id}/status`, {
        method: 'PATCH',
        token: adminToken,
        body: { status: 'NonExistentStatus' },
      });
      assert.equal(badStatus.status, 400);
    });
  });

  // =========================================================================
  // 5. ADMIN PORTAL APIs (DASHBOARD, REPORTS, USERS, JUDGES, ANNOUNCEMENTS)
  // =========================================================================
  describe('5. Admin Portal APIs & Validations', () => {
    it('GET /api/admin/dashboard and /api/admin/reports return consistent metrics', async () => {
      const dash = await apiCall('/api/admin/dashboard', { token: adminToken });
      assert.equal(dash.status, 200);
      assert.ok(Array.isArray(dash.data.stats));
      assert.ok(Array.isArray(dash.data.hackathons));

      const reports = await apiCall('/api/admin/reports', { token: adminToken });
      assert.equal(reports.status, 200);
      assert.ok(Array.isArray(reports.data.submissionsByHackathon));
    });

    it('Admin Judge workflow: invite -> approve -> reject -> remove', async () => {
      const invite = await apiCall('/api/admin/judges/invite', {
        method: 'POST',
        token: adminToken,
        body: { name: 'Dr. Invited QA', email: 'invited.qa@example.com', expertise: 'Security' },
      });
      assert.equal(invite.status, 201);
      const jId = invite.data.judge.id;

      // Approve pending seeded judge
      const approve = await apiCall(`/api/admin/judges/${pendingJudgeUser._id}/approve`, {
        method: 'PATCH',
        token: adminToken,
      });
      assert.equal(approve.status, 200);
      assert.equal(approve.data.status, 'approved');

      // Now previously pending judge can log in!
      const jLogin = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'david.kim@web3judges.net', password: 'Judge@2026_password' },
      });
      assert.equal(jLogin.status, 200);

      // Reject invited judge
      const reject = await apiCall(`/api/admin/judges/${jId}/reject`, {
        method: 'PATCH',
        token: adminToken,
      });
      assert.equal(reject.status, 200);
      assert.equal(reject.data.status, 'rejected');

      // Remove invited judge
      const remove = await apiCall(`/api/admin/judges/${jId}`, {
        method: 'DELETE',
        token: adminToken,
      });
      assert.equal(remove.status, 200);
    });

    it('Admin User attendance & status & role updates validate inputs cleanly', async () => {
      const att = await apiCall(`/api/admin/users/${participantUser._id}/attendance`, {
        method: 'PATCH',
        token: adminToken,
        body: { isPresent: true },
      });
      assert.equal(att.status, 200);
      assert.equal(att.data.isPresent, true);

      const badRole = await apiCall(`/api/admin/users/${participantUser._id}/role`, {
        method: 'PATCH',
        token: adminToken,
        body: { role: 'supergod' },
      });
      assert.equal(badRole.status, 400);

      const badStatus = await apiCall(`/api/admin/users/${participantUser._id}/status`, {
        method: 'PATCH',
        token: adminToken,
        body: { status: 'invalid-status' },
      });
      assert.equal(badStatus.status, 400);

      const badId = await apiCall('/api/admin/users/not-an-objectid/status', {
        method: 'PATCH',
        token: adminToken,
        body: { status: 'active' },
      });
      assert.ok(badId.status === 400 || badId.status === 404);
    });

    it('Admin Announcements CRUD (including Judges audience, publish, delete)', async () => {
      const createAnn = await apiCall('/api/announcements', {
        method: 'POST',
        token: adminToken,
        body: {
          title: 'Judges Briefing',
          body: 'Please submit all scores by Friday.',
          audience: 'Judges',
          hackathon: 'Codways QA Championship 2027',
        },
      });
      assert.equal(createAnn.status, 201);
      const annId = createAnn.data.id;

      const pubAnn = await apiCall(`/api/announcements/${annId}/publish`, {
        method: 'PATCH',
        token: adminToken,
      });
      assert.equal(pubAnn.status, 200);
      assert.equal(pubAnn.data.status, 'Published');

      const delAnn = await apiCall(`/api/announcements/${annId}`, {
        method: 'DELETE',
        token: adminToken,
      });
      assert.equal(delAnn.status, 200);
    });

    it('PUT /api/auth/password validates current password and updates password in DB', async () => {
      const wrongPass = await apiCall('/api/auth/password', {
        method: 'PUT',
        token: adminToken,
        body: { currentPassword: 'WrongPassword1!', newPassword: 'NewAdmin@2026' },
      });
      assert.equal(wrongPass.status, 401);

      const okPass = await apiCall('/api/auth/password', {
        method: 'PUT',
        token: adminToken,
        body: { currentPassword: process.env.ADMIN_PASSWORD || 'Admin@2345', newPassword: 'NewAdmin@2026' },
      });
      assert.equal(okPass.status, 200);

      const relogin = await apiCall('/api/auth/login', {
        method: 'POST',
        body: { email: 'admin@hackathon.com', password: 'NewAdmin@2026' },
      });
      assert.equal(relogin.status, 200);
    });
  });
});
