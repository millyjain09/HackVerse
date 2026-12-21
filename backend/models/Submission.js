import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  tagline: { type: String },
  description: { type: String },
  problem: { type: String },
  solution: { type: String },
  techStack: [{ type: String }],
  
  hackathonId: { type: String, required: true },
  hackathonName: { type: String, required: true },
  
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  teamName: { type: String, default: 'Solo Submission' },
  
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  submitterName: { type: String },
  
  frontendRepo: { type: String, default: '' },
  backendRepo: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  
  round: { type: String, default: 'Round 1' },
  status: { 
    type: String, 
    enum: ['Submitted', 'Pending', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected'], 
    default: 'Submitted' 
  },
  
  scores: {
    innovation: { type: Number, default: 0 },
    uiUx: { type: Number, default: 0 },
    techStack: { type: Number, default: 0 },
    feasibility: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 }
  },
  feedback: { type: String, default: '' },
  judgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  judgedByName: { type: String, default: '' },
  judgedAt: { type: Date },
  
  submittedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema);
