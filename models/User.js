const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    preferences: {
      fontSize: { type: String, default: 'medium' },
      fontFamily: { type: String, default: 'sans-serif' },
      highContrast: { type: Boolean, default: false },
      lineHeight: { type: Number, default: 1.8 },
    },
  },
  { timestamps: true }
);

// Chiffre le mot de passe avant chaque sauvegarde
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model('User', userSchema);