const mongoose = require('mongoose');
const Utilisateur = require('./utilisateur');

module.exports = Utilisateur.discriminator('admin', 
  new mongoose.Schema({}, { discriminatorKey: 'role' })
);