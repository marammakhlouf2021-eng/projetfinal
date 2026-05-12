const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/database';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('connected');
  })
  .catch((err) => {
    console.log(err);
  });

module.exports = mongoose;