const mongoose = require('mongoose');

const options = { discriminatorKey: 'role', collection: 'utilisateurs' };

const UtilisateurSchema = new mongoose.Schema({
  nom:          { type: String, required: true },
  prenom:       { type: String, required: true },
  email:        { type: String, required: true, unique: true },
  telephone:    { type: String, default: '' },
  password:     { type: String },
  dateCreation: { type: Date, default: Date.now }
}, options);

module.exports = mongoose.model('Utilisateur', UtilisateurSchema);