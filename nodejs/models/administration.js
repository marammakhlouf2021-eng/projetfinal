// models/administration.js
const mongoose = require('mongoose');
const Utilisateur = require('./utilisateur');

module.exports = Utilisateur.discriminator('administration', 
  new mongoose.Schema({}, { discriminatorKey: 'role' })
);