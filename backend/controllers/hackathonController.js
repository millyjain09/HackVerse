import mongoose from 'mongoose';
import Hackathon from '../models/Hackathon.js';

const validateHackathonDates = ({ startDate, endDate }) => {
  if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
    return 'End date must be on or after start date.';
  }
  return null;
};

// Get all hackathons (Used by both Admin and User Explorer)
export const getHackathons = async (req, res) => {
  try {
    const hackathons = await Hackathon.find().sort({ createdAt: -1 }); // Newest first
    res.status(200).json(hackathons);
  } catch (error) {
    console.error("Error fetching hackathons:", error);
    res.status(500).json({ error: "Failed to fetch hackathons" });
  }
};

// Get a single hackathon by ID
export const getHackathonById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: "Hackathon not found" });
    }
    const hackathon = await Hackathon.findById(id);
    
    if (!hackathon) {
      return res.status(404).json({ error: "Hackathon not found" });
    }
    
    res.status(200).json(hackathon);
  } catch (error) {
    console.error("Error fetching hackathon details:", error);
    res.status(500).json({ error: "Failed to fetch hackathon details" });
  }
};

// Create a new hackathon (Used by Admin)
export const createHackathon = async (req, res) => {
  try {
    const { name, startDate, endDate, registrationDeadline } = req.body;
    if (!name || !startDate || !endDate || !registrationDeadline) {
      return res.status(400).json({ error: "Name, start date, end date, and registration deadline are required." });
    }
    const dateError = validateHackathonDates({ startDate, endDate });
    if (dateError) {
      return res.status(400).json({ error: dateError });
    }
    const newHackathon = new Hackathon(req.body);
    const savedHackathon = await newHackathon.save();
    res.status(201).json(savedHackathon);
  } catch (error) {
    console.error("Error creating hackathon:", error);
    res.status(400).json({ error: "Failed to create hackathon" });
  }
};

// Update a hackathon
export const updateHackathon = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: "Hackathon not found to update" });
    }

    const existing = await Hackathon.findById(id);
    if (!existing) {
      return res.status(404).json({ error: "Hackathon not found to update" });
    }

    const dateError = validateHackathonDates({
      startDate: req.body.startDate ?? existing.startDate,
      endDate: req.body.endDate ?? existing.endDate,
    });
    if (dateError) {
      return res.status(400).json({ error: dateError });
    }
    
    // Find by ID and update with the new data from req.body
    const updatedHackathon = await Hackathon.findByIdAndUpdate(
      id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );
    
    res.status(200).json(updatedHackathon);
  } catch (error) {
    console.error("Error updating hackathon:", error);
    res.status(500).json({ error: "Failed to update hackathon" });
  }
};

// Delete a hackathon (Used by Admin)
export const deleteHackathon = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: "Hackathon not found" });
    }
    const deletedHackathon = await Hackathon.findByIdAndDelete(id);
    
    if (!deletedHackathon) {
      return res.status(404).json({ error: "Hackathon not found" });
    }
    
    // Returning the ID matches the frontend expectations in hackathonAPI.js
    res.status(200).json({ message: "Hackathon deleted successfully", id });
  } catch (error) {
    console.error("Error deleting hackathon:", error);
    res.status(500).json({ error: "Failed to delete hackathon" });
  }
};