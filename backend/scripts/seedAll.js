import mongoose from 'mongoose';
import User from '../models/User.js';
import Hackathon from '../models/Hackathon.js';
import Team from '../models/Team.js';
import Submission from '../models/Submission.js';
import Announcement from '../models/Announcement.js';

export const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    const hackathonCount = await Hackathon.countDocuments();

    if (userCount > 0 && hackathonCount > 0) {
      console.log('⚡ Database already contains data. Checking if submissions/announcements need seeding...');
      const subCount = await Submission.countDocuments();
      const annCount = await Announcement.countDocuments();
      if (subCount > 0 && annCount > 0) {
        console.log('✅ All collections populated.');
        return;
      }
    }

    console.log('🌱 Seeding rich real data into database...');

    // 1. SEED ADMIN
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@hackathon.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        fullName: process.env.ADMIN_NAME || 'Super Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@2345',
        role: 'admin',
        status: 'active',
        provider: 'local',
        isVerified: true,
      });
      console.log('👤 Admin seeded:', admin.email);
    }

    // 2. SEED JUDGES
    const judgesData = [
      {
        fullName: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@devdash.io',
        password: 'Judge@2026_password',
        role: 'judge',
        status: 'approved',
        provider: 'local',
        isVerified: true,
        college: 'Stanford AI Lab / Senior Fellow',
        skills: ['AI/ML', 'System Architecture', 'Python', 'Evaluation']
      },
      {
        fullName: 'Michael Torres',
        email: 'michael.torres@devdash.io',
        password: 'Judge@2026_password',
        role: 'judge',
        status: 'approved',
        provider: 'local',
        isVerified: true,
        college: 'Cloud Architecture & DevOps Lead',
        skills: ['Kubernetes', 'Cloud Security', 'Go', 'Scalability']
      },
      {
        fullName: 'Priya Sharma',
        email: 'priya.sharma@innovate.co',
        password: 'Judge@2026_password',
        role: 'judge',
        status: 'approved',
        provider: 'local',
        isVerified: true,
        college: 'VP of Product @ TechSphere',
        skills: ['Product Design', 'UI/UX', 'React', 'FinTech']
      },
      {
        fullName: 'David Kim',
        email: 'david.kim@web3judges.net',
        password: 'Judge@2026_password',
        role: 'judge',
        status: 'pending',
        provider: 'local',
        isVerified: false,
        college: 'Web3 Foundation Fellow',
        skills: ['Solidity', 'Smart Contracts', 'Cryptography']
      }
    ];

    const judges = [];
    for (const j of judgesData) {
      let judge = await User.findOne({ email: j.email });
      if (!judge) {
        judge = await User.create(j);
      }
      judges.push(judge);
    }
    console.log(`⚖️  Judges seeded: ${judges.length}`);

    // 3. SEED PARTICIPANTS
    const participantsData = [
      {
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@mail.com',
        password: 'User@2026_password',
        role: 'participant',
        status: 'active',
        provider: 'local',
        isVerified: true,
        college: 'IIT Delhi',
        course: 'B.Tech Computer Science',
        location: 'New Delhi, India',
        participationType: 'LEADER',
        skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'TailwindCSS']
      },
      {
        fullName: 'Emily Chen',
        email: 'emily.chen@mail.com',
        password: 'User@2026_password',
        role: 'participant',
        status: 'active',
        provider: 'local',
        isVerified: true,
        college: 'MIT EECS',
        course: 'M.S. Artificial Intelligence',
        location: 'Cambridge, MA, USA',
        participationType: 'MEMBER',
        skills: ['Python', 'PyTorch', 'FastAPI', 'LLMs', 'Vector DBs']
      },
      {
        fullName: 'Rohan Gupta',
        email: 'rohan.gupta@mail.com',
        password: 'User@2026_password',
        role: 'participant',
        status: 'active',
        provider: 'local',
        isVerified: true,
        college: 'BITS Pilani',
        course: 'B.E. Computer Science',
        location: 'Bengaluru, India',
        participationType: 'MEMBER',
        skills: ['Figma', 'UI/UX', 'Next.js', 'Tailwind', 'Motion']
      },
      {
        fullName: 'Maya Patel',
        email: 'maya.patel@mail.com',
        password: 'User@2026_password',
        role: 'participant',
        status: 'active',
        provider: 'local',
        isVerified: true,
        college: 'UC Berkeley',
        course: 'B.S. Software Engineering',
        location: 'Berkeley, CA, USA',
        participationType: 'LEADER',
        skills: ['Rust', 'Solidity', 'Web3', 'React', 'Docker']
      }
    ];

    const participants = [];
    for (const p of participantsData) {
      let part = await User.findOne({ email: p.email });
      if (!part) {
        part = await User.create(p);
      }
      participants.push(part);
    }
    console.log(`🚀 Participants seeded: ${participants.length}`);

    // 4. SEED HACKATHONS
    const hackathonsData = [
      {
        name: 'Code the Future 2026',
        startDate: '2026-06-15',
        endDate: '2026-06-30',
        registrationDeadline: '2026-06-10',
        mode: 'Online',
        location: 'Global Virtual',
        prize: '$15,000 USD',
        teamSize: '1 - 4 Members',
        tags: ['AI/ML', 'Cloud', 'Web3', 'Open Innovation'],
        overview: 'Build cutting-edge applications powered by generative AI, edge computing, and modern developer stacks.',
        objectives: [
          'Develop working prototype applications addressing global sustainability or developer productivity.',
          'Leverage modern APIs and open-source models.',
          'Present a functional demo and comprehensive documentation.'
        ],
        benefits: [
          '$15,000 Cash Prize Pool + Cloud Credits',
          'Fast-track interview opportunities with partner companies',
          '1-on-1 mentorship from industry architects',
          'Global verified digital certification'
        ],
        stages: [
          { title: 'Registration & Ideation', date: 'June 10', description: 'Submit proposal and assemble your team' },
          { title: 'MVP Build Sprint', date: 'June 22', description: 'Working prototype codebase checkpoint' },
          { title: 'Grand Finale & Demo Day', date: 'June 30', description: 'Live pitch to our jury panel' }
        ],
        organizers: [
          { name: 'HackVerse Organizers', role: 'Primary Organizer', email: 'hackathons@hackverse.io' },
          { name: 'HackVerse Network', role: 'Co-Host', email: 'support@hackverse.io' }
        ],
        status: 'Upcoming',
        banner: '🎯',
        color: '#00C2B2',
        participants: 148,
        submissions: 24
      },
      {
        name: 'Hackforge 3.0',
        startDate: '2026-03-01',
        endDate: '2026-03-25',
        registrationDeadline: '2026-02-28',
        mode: 'Online',
        location: 'Remote',
        prize: '$10,000 USD',
        teamSize: '1 - 4 Members',
        tags: ['AI Agents', 'DevTools', 'FullStack'],
        overview: 'Sprint to craft the future of automated software engineering, developer tooling, and smart agents.',
        objectives: [
          'Build developer tools or agents that automate real-world developer workflows.',
          'High quality UI, robust APIs, and clean open source repositories.'
        ],
        benefits: [
          '$10,000 in prizes and seed grants',
          'Direct mentorship from leading CTOs',
          'Investor demo day exposure'
        ],
        stages: [
          { title: 'Kickoff & Team Setup', date: 'March 01', description: 'Challenge launch and brainstorming' },
          { title: 'Round 1 Submission', date: 'March 15', description: 'Architecture diagram and code repo' },
          { title: 'Final Pitch & Evaluation', date: 'March 25', description: 'Project demonstration & judging' }
        ],
        organizers: [
          { name: 'HackVerse Organizers', role: 'Host', email: 'events@hackverse.io' }
        ],
        status: 'Ongoing',
        banner: '⚡',
        color: '#0EA5E9',
        participants: 230,
        submissions: 42
      },
      {
        name: 'Innovate to Elevate 2026',
        startDate: '2026-05-01',
        endDate: '2026-05-20',
        registrationDeadline: '2026-04-28',
        mode: 'Hybrid',
        location: 'Bengaluru, India',
        prize: '$25,000 USD',
        teamSize: '2 - 5 Members',
        tags: ['FinTech', 'HealthTech', 'GreenTech'],
        overview: 'Bringing together visionaries in financial technology, healthcare, and sustainability to build impactful digital solutions.',
        objectives: [
          'Design and build high-throughput resilient fintech or healthtech engines.',
          'Deliver secure, compliant, and user-centric web/mobile applications.'
        ],
        benefits: [
          '$25,000 Cash Prizes + Incubation support',
          'Cloud infrastructure credits worth $5,000 per team',
          'Media spotlight and tech press coverage'
        ],
        stages: [
          { title: 'Online Qualifier', date: 'May 05', description: 'Idea submission and technical screening' },
          { title: 'Offline Hack Sprint', date: 'May 18', description: '36-hour physical hackathon in Bengaluru' },
          { title: 'Award Gala', date: 'May 20', description: 'Winners announcement and networking dinner' }
        ],
        organizers: [
          { name: 'HackVerse Organizers', role: 'Organizer', email: 'india@hackverse.io' }
        ],
        status: 'Upcoming',
        banner: '💡',
        color: '#6366F1',
        participants: 310,
        submissions: 58
      },
      {
        name: 'Build Beyond Limits 2025',
        startDate: '2025-11-01',
        endDate: '2025-11-20',
        registrationDeadline: '2025-10-28',
        mode: 'Online',
        location: 'Global Virtual',
        prize: '$20,000 USD',
        teamSize: '1 - 4 Members',
        tags: ['IoT', 'Smart Cities', 'Robotics'],
        overview: 'Annual flagship competition for embedded IoT, robotics, and connected urban infrastructure software.',
        objectives: ['Deploy connected smart systems with live telemetry.'],
        benefits: ['Verified digital certificate', 'Hall of Fame induction'],
        stages: [
          { title: 'Ideation', date: 'Nov 05', description: 'Circuit design & software plan' },
          { title: 'Final Demo', date: 'Nov 20', description: 'Live video evaluation' }
        ],
        organizers: [{ name: 'HackVerse Organizers', role: 'Host', email: 'contact@hackverse.io' }],
        status: 'Completed',
        banner: '🏆',
        color: '#10B981',
        participants: 512,
        submissions: 84
      }
    ];

    const hackathons = [];
    for (const h of hackathonsData) {
      let hack = await Hackathon.findOne({ name: h.name });
      if (!hack) {
        hack = await Hackathon.create(h);
      }
      hackathons.push(hack);
    }
    console.log(`🎪 Hackathons seeded: ${hackathons.length}`);

    // Update participants with registeredHackathons
    if (participants.length > 0 && hackathons.length > 0) {
      const p1 = participants[0]; // Aarav
      const p2 = participants[1]; // Emily
      const h1 = hackathons[0]; // Code the Future 2026
      const h2 = hackathons[1]; // Hackforge 3.0

      if (!p1.registeredHackathons.includes(h1._id.toString())) {
        p1.registeredHackathons.push(h1._id.toString());
      }
      if (!p1.registeredHackathons.includes(h2._id.toString())) {
        p1.registeredHackathons.push(h2._id.toString());
      }
      await p1.save();

      if (!p2.registeredHackathons.includes(h1._id.toString())) {
        p2.registeredHackathons.push(h1._id.toString());
        await p2.save();
      }
    }

    // 5. SEED TEAMS
    const teamsData = [
      {
        name: 'CodeCrafters',
        inviteCode: 'CW7721',
        hackathonId: hackathons[0]._id.toString(),
        hackathonName: hackathons[0].name,
        leader: participants[0]._id,
        members: [participants[0]._id, participants[1]._id, participants[2]._id],
        maxSize: 4,
        status: 'Forming'
      },
      {
        name: 'NeuralNomads',
        inviteCode: 'CW4490',
        hackathonId: hackathons[1]._id.toString(),
        hackathonName: hackathons[1].name,
        leader: participants[3]._id,
        members: [participants[3]._id],
        maxSize: 4,
        status: 'Forming'
      },
      {
        name: 'EcoTech Innovators',
        inviteCode: 'CW9123',
        hackathonId: hackathons[2]._id.toString(),
        hackathonName: hackathons[2].name,
        leader: participants[0]._id,
        members: [participants[0]._id],
        maxSize: 4,
        status: 'Forming'
      }
    ];

    const teams = [];
    for (const t of teamsData) {
      let team = await Team.findOne({ inviteCode: t.inviteCode });
      if (!team) {
        team = await Team.create(t);
      }
      teams.push(team);
    }
    console.log(`🛡️  Teams seeded: ${teams.length}`);

    // Link teams to users
    if (participants[0] && teams[0]) {
      if (!participants[0].teams) participants[0].teams = [];
      if (!participants[0].teams.includes(teams[0]._id)) {
        participants[0].teams.push(teams[0]._id);
        await participants[0].save();
      }
    }

    // 6. SEED SUBMISSIONS
    const submissionsData = [
      {
        title: 'EcoTrack AI',
        tagline: 'Autonomous Carbon Footprint Tracking & Energy Optimization via IoT & LLMs',
        problem: 'Enterprises struggle to monitor real-time greenhouse gas emissions across distributed offices.',
        solution: 'EcoTrack uses IoT power telemetry and generative AI agent analytics to recommend actionable power saving schedules.',
        techStack: ['React', 'Node.js', 'MongoDB', 'Chart.js', 'Express', 'Python FastAPI'],
        hackathonId: hackathons[0]._id.toString(),
        hackathonName: hackathons[0].name,
        teamId: teams[0]._id,
        teamName: teams[0].name,
        submittedBy: participants[0]._id,
        submitterName: participants[0].fullName,
        frontendRepo: 'https://github.com/codecrafters/ecotrack-frontend',
        backendRepo: 'https://github.com/codecrafters/ecotrack-backend',
        liveUrl: 'https://ecotrack-demo.vercel.app',
        videoUrl: 'https://youtube.com/watch?v=sample-ecotrack',
        round: 'Round 1 - Vision Craft',
        status: 'Under Review',
        scores: {
          innovation: 23,
          uiUx: 22,
          techStack: 24,
          feasibility: 21,
          totalScore: 90
        },
        feedback: 'Brilliant execution of the IoT telemetry parsing. The UI dashboards are crisp, responsive, and ready for Round 2.',
        judgedBy: judges[0]._id,
        judgedByName: judges[0].fullName,
        judgedAt: new Date()
      },
      {
        title: 'MediConnect FHIR',
        tagline: 'Decentralized Patient Records & Telemedicine with Zero-Knowledge Consent',
        problem: 'Healthcare data silos compromise patient privacy and delay emergency treatments across healthcare networks.',
        solution: 'Built an open-source FHIR protocol gateway enabling encrypted patient-controlled consent and instant clinical telemetry.',
        techStack: ['Next.js', 'TypeScript', 'Solidity', 'IPFS', 'Node.js', 'TailwindCSS'],
        hackathonId: hackathons[1]._id.toString(),
        hackathonName: hackathons[1].name,
        teamId: teams[1]._id,
        teamName: teams[1].name,
        submittedBy: participants[3]._id,
        submitterName: participants[3].fullName,
        frontendRepo: 'https://github.com/neuralnomads/mediconnect',
        backendRepo: 'https://github.com/neuralnomads/mediconnect-api',
        liveUrl: 'https://mediconnect.io',
        videoUrl: 'https://youtube.com/watch?v=sample-mediconnect',
        round: 'Round 1 - Vision Craft',
        status: 'Shortlisted',
        scores: {
          innovation: 25,
          uiUx: 21,
          techStack: 24,
          feasibility: 22,
          totalScore: 92
        },
        feedback: 'Superb architecture and strong cryptographic implementation. Excellent feasibility.',
        judgedBy: judges[1]._id,
        judgedByName: judges[1].fullName,
        judgedAt: new Date()
      },
      {
        title: 'SmartFarm IoT Suite',
        tagline: 'Precision Agriculture Telemetry & Crop Disease Detection at the Edge',
        problem: 'Smallholder farmers lose up to 35% of harvest due to late diagnosis of plant pathology and uneven irrigation.',
        solution: 'Solar-powered microcontroller units streaming soil moisture and camera-based edge inference for leaf blight detection.',
        techStack: ['Python', 'FastAPI', 'React', 'TensorFlow Lite', 'MQTT', 'TailwindCSS'],
        hackathonId: hackathons[2]._id.toString(),
        hackathonName: hackathons[2].name,
        teamId: teams[2]._id,
        teamName: teams[2].name,
        submittedBy: participants[0]._id,
        submitterName: participants[0].fullName,
        frontendRepo: 'https://github.com/ecotech/smartfarm',
        backendRepo: 'https://github.com/ecotech/smartfarm-core',
        liveUrl: 'https://smartfarm-demo.netlify.app',
        videoUrl: 'https://youtube.com/watch?v=sample-smartfarm',
        round: 'Round 1 - Vision Craft',
        status: 'Submitted',
        scores: {
          innovation: 21,
          uiUx: 20,
          techStack: 21,
          feasibility: 22,
          totalScore: 84
        },
        feedback: 'Promising edge inference pipeline. Awaiting live field test results.',
        judgedBy: judges[2]._id,
        judgedByName: judges[2].fullName,
        judgedAt: new Date()
      },
      {
        title: 'FinSync AI',
        tagline: 'Autonomous AI Financial Assistant and Micro-Savings Engine for Developers',
        problem: 'Freelance software developers lack predictable cash flow forecasting and tax reserve automation.',
        solution: 'FinSync connects bank webhooks, forecasts quarterly tax liabilities, and automatically sweeps micro-savings.',
        techStack: ['React', 'Node.js', 'Express', 'Plaid API', 'Recharts'],
        hackathonId: hackathons[3]._id.toString(),
        hackathonName: hackathons[3].name,
        teamId: teams[0]._id,
        teamName: teams[0].name,
        submittedBy: participants[0]._id,
        submitterName: participants[0].fullName,
        frontendRepo: 'https://github.com/codecrafters/finsync',
        backendRepo: 'https://github.com/codecrafters/finsync-api',
        liveUrl: 'https://finsync-app.com',
        videoUrl: 'https://youtube.com/watch?v=sample-finsync',
        round: 'Final Submission',
        status: 'Accepted',
        scores: {
          innovation: 24,
          uiUx: 25,
          techStack: 24,
          feasibility: 24,
          totalScore: 97
        },
        feedback: 'First place award winner in FinTech track! Production quality code and beautiful UX.',
        judgedBy: judges[2]._id,
        judgedByName: judges[2].fullName,
        judgedAt: new Date()
      }
    ];

    for (const sub of submissionsData) {
      let existingSub = await Submission.findOne({ title: sub.title });
      if (!existingSub) {
        await Submission.create(sub);
      }
    }
    console.log(`📦 Submissions seeded: ${submissionsData.length}`);

    // 7. SEED ANNOUNCEMENTS
    const announcementsData = [
      {
        title: 'Round 1 Evaluation Guidelines & Scoring Rubric Released',
        body: 'The official scoring rubric for Code the Future 2026 is live. Submissions will be evaluated on Innovation (25%), Technical Execution (25%), UI/UX (25%), and Feasibility (25%).',
        audience: 'All Participants',
        hackathon: hackathons[0].name,
        hackathonId: hackathons[0]._id.toString(),
        status: 'Published',
        publishedOn: new Date('2026-06-16T10:00:00Z')
      },
      {
        title: '1-on-1 Mentor Office Hours Booking Open',
        body: 'Senior engineering leads from Google, AWS, and partner mentors are available for 25-minute architecture review sessions. Reserve your slot in the team workspace.',
        audience: 'Teams',
        hackathon: hackathons[1].name,
        hackathonId: hackathons[1]._id.toString(),
        status: 'Published',
        publishedOn: new Date('2026-03-05T14:30:00Z')
      },
      {
        title: 'Submission Grace Period: 2-Hour Extension Granted',
        body: 'Due to network traffic on GitHub API, all teams receive an automatic 2-hour extension on final repository submission links.',
        audience: 'All Participants',
        hackathon: hackathons[0].name,
        hackathonId: hackathons[0]._id.toString(),
        status: 'Published',
        publishedOn: new Date('2026-06-22T18:00:00Z')
      },
      {
        title: 'Grand Finale Demo Day Live Stream Details',
        body: 'Join the live audience broadcast on YouTube and Twitch as top 10 finalists present their working software to venture capital judges.',
        audience: 'Judges & Participants',
        hackathon: hackathons[2].name,
        hackathonId: hackathons[2]._id.toString(),
        status: 'Draft',
        publishedOn: null
      }
    ];

    for (const ann of announcementsData) {
      let existingAnn = await Announcement.findOne({ title: ann.title });
      if (!existingAnn) {
        await Announcement.create(ann);
      }
    }
    console.log(`📢 Announcements seeded: ${announcementsData.length}`);

    console.log('🎉 Full database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
  }
};

export default seedDatabase;
