const mongoose = require('mongoose');
const Utilisateur = require('./utilisateur');

module.exports = Utilisateur.discriminator('etudiant', 
  new mongoose.Schema({
    classe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classe',
      default: null
    }
  }, { discriminatorKey: 'role' })
);