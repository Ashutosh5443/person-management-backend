const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// --- MIDDLEWARE ---
app.use(cors()); // Allow Frontend connection
app.use(bodyParser.json()); 
app.use(bodyParser.urlencoded({ extended: true }));

// ⚡ SPEED TIP: I removed the console.log middleware. 
// Printing to the terminal on every request slows down the server.

// --- DATABASE CONNECTION ---
// ⚡ SPEED TIP: 127.0.0.1 is faster than 'localhost' on some systems
mongoose.connect('mongodb://127.0.0.1:27017/personDB')
  .then(() => console.log('✅ MongoDB Connected (High Speed Mode)'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// --- SCHEMA ---
const personSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
  mobileNumber: { type: String, required: true, match: /^[0-9]{10}$/ }
}, { timestamps: true });

// ⚡ SPEED TIP: Create an Index on 'createdAt'.
// This makes sorting by "Newest First" instant, even with 10,000+ records.
personSchema.index({ createdAt: -1 });

const Person = mongoose.model('Person', personSchema);

// --- ROUTES ---

// 1. GET ALL (Optimized)
app.get('/person', async (req, res) => {
  try {
    // ⚡ SPEED TIP: .lean() converts complex Mongoose Documents into simple JSON objects.
    // It is 3x-5x faster for reading data.
    const people = await Person.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ data: people });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// 2. GET ONE (Optimized)
app.get('/person/:id', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id).lean(); // ⚡ .lean() used here too
    if (!person) return res.status(404).json({ message: "Person not found" });
    res.status(200).json({ data: person });
  } catch (error) {
    res.status(400).json({ message: "Invalid ID" });
  }
});

// 3. CREATE
app.post('/person', async (req, res) => {
  try {
    const newPerson = new Person(req.body);
    await newPerson.save();
    // console.log removed for speed
    res.status(201).json({ message: "Created", data: newPerson });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 4. UPDATE
app.put('/person/:id', async (req, res) => {
  try {
    const updated = await Person.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    ).lean(); // ⚡ .lean() returns the simple object faster
    
    if (!updated) return res.status(404).json({ message: "Person not found" });
    res.status(200).json({ message: "Updated", data: updated });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 5. DELETE (Direct)
app.delete('/person/:id', async (req, res) => {
  try {
    const deleted = await Person.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Person not found" });
    res.status(200).json({ message: "Deleted" });
  } catch (error) {
    res.status(400).json({ message: "Error deleting" });
  }
});

// --- START SERVER ---
app.listen(PORT, () => {
  console.log(`🚀 Optimized Server running on http://localhost:${PORT}`);
});