const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    titre: {
      type: String,
      default: 'Document sans titre',
    },
    originalText: {
      type: String,
      required: true,
    },
    falcText: {
      type: String,
      required: true,
    },
    actions: {
      type: [String],
      default: [],
    },
    motsDifficiles: [
      {
        mot: String,
        definition: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);