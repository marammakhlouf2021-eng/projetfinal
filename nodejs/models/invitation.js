const mongoose = require('mongoose');

const InvitationSchema = new mongoose.Schema({
  email: { type: String, required: true },
  role: { type: String, enum: ['Professeur', 'Administration', 'Etudiant'], required: true },
  token: { type: String, required: true },
  classe: { type: mongoose.Schema.Types.ObjectId, ref: 'Classe', default: null },
  statut: { type: String, enum: ['en_attente', 'acceptee'], default: 'en_attente' },
  dateEnvoi: { type: Date, default: Date.now },
  expiration: { type: Date, required: true }
});

module.exports = mongoose.model('Invitation', InvitationSchema);