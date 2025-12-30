const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/personDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected Successfully'))
.catch(err => console.log('MongoDB Connection Error:', err));

// Person Schema
const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['Male', 'Female', 'Other']
  },
  mobileNumber: {
    type: String,
    required: true,
    match: /^[0-9]{10}$/
  }
}, {
  timestamps: true
});

const Person = mongoose.model('Person', personSchema);

// Routes

// GET /person - Get all persons
app.get('/person', async (req, res) => {
  try {
    const persons = await Person.find();
    res.status(200).json({
      success: true,
      count: persons.length,
      data: persons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching persons',
      error: error.message
    });
  }
});

// GET /person/:id - Get single person
app.get('/person/:id', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).json({
        success: false,
        message: 'Person not found'
      });
    }
    res.status(200).json({
      success: true,
      data: person
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching person',
      error: error.message
    });
  }
});

// POST /person - Create new person
app.post('/person', async (req, res) => {
  try {
    const { name, age, gender, mobileNumber } = req.body;
    
    // Validation
    if (!name || !age || !gender || !mobileNumber) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const newPerson = new Person({
      name,
      age,
      gender,
      mobileNumber
    });

    const savedPerson = await newPerson.save();
    res.status(201).json({
      success: true,
      message: 'Person created successfully',
      data: savedPerson
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating person',
      error: error.message
    });
  }
});

// PUT /person/:id - Update person
app.put('/person/:id', async (req, res) => {
  try {
    const { name, age, gender, mobileNumber } = req.body;
    
    const updatedPerson = await Person.findByIdAndUpdate(
      req.params.id,
      { name, age, gender, mobileNumber },
      { new: true, runValidators: true }
    );

    if (!updatedPerson) {
      return res.status(404).json({
        success: false,
        message: 'Person not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Person updated successfully',
      data: updatedPerson
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating person',
      error: error.message
    });
  }
});

// DELETE /person/:id - Delete person
app.delete('/person/:id', async (req, res) => {
  try {
    const deletedPerson = await Person.findByIdAndDelete(req.params.id);
    
    if (!deletedPerson) {
      return res.status(404).json({
        success: false,
        message: 'Person not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Person deleted successfully',
      data: deletedPerson
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting person',
      error: error.message
    });
  }
});

// Root route
app.get('/', (req, res) => {
  res.send('Person Management API is running');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});