const mongoose = require('mongoose');
const Utilisateur = require('./utilisateur');

module.exports = Utilisateur.discriminator('professeur', 
  new mongoose.Schema({
    matieresAutorisees: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Matiere'
    }]
  }, { discriminatorKey: 'role' })
);