const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Inscription : POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { nom, email, password } = req.body;

    if (!nom || !email || !password) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }

    const user = await User.create({ nom, email, password });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(201).json({
      message: 'Compte créé avec succès',
      token,
      user: {
        id: user._id,
        nom: user.nom,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

// Connexion : POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        nom: user.nom,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

// Préférences d'accessibilité : PUT /api/auth/preferences
router.put('/preferences', authMiddleware, async (req, res) => {
  try {
    const { fontSize, fontFamily, highContrast, lineHeight } = req.body;

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        $set: {
          ...(fontSize && { 'preferences.fontSize': fontSize }),
          ...(fontFamily && { 'preferences.fontFamily': fontFamily }),
          ...(typeof highContrast === 'boolean' && { 'preferences.highContrast': highContrast }),
          ...(lineHeight && { 'preferences.lineHeight': lineHeight }),
        },
      },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Préférences mises à jour',
      preferences: user.preferences,
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

module.exports = router;