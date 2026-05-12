const mongoose = require('mongoose');

const RenitalisationSchema = new mongoose.Schema({
  email:      { type: String, required: true },
  role:       { type: String, required: true },
  token:      { type: String, required: true },
  expiration: { type: Date,   required: true }
});

module.exports = mongoose.model('Renitialisation', RenitalisationSchema);