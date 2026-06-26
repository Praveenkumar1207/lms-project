const mongoose = require('mongoose');

// Generic atomic counter for auto-incrementing sequences
const counterSchema = new mongoose.Schema({
  _id: {type: String, required: true}, // e.g. 'certificate'
  seq: {type: Number, default: 0},
});

counterSchema.statics.nextSequence = async function(name) {
  const doc = await this.findOneAndUpdate(
    {_id: name},
    {$inc: {seq: 1}},
    {upsert: true, new: true},
  );
  return doc.seq;
};

const Counter = mongoose.model('Counter', counterSchema);

module.exports = Counter;
