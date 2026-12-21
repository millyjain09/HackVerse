import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  audience: { 
    type: String, 
    enum: ['All Participants', 'Judges & Participants', 'Teams', 'Judges'], 
    default: 'All Participants' 
  },
  hackathon: { type: String, default: 'General' },
  hackathonId: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['Draft', 'Published', 'Scheduled'], 
    default: 'Draft' 
  },
  publishedOn: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model('Announcement', announcementSchema);
