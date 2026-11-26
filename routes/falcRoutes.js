const express = require('express');
const Document = require('../models/Document');
const authMiddleware = require('../middleware/authMiddleware');
const { traduireEnFalc } = require('../services/falcService');

const router = express.Router();

// Traduire et sauvegarder : POST /api/falc/translate
router.post('/translate', authMiddleware, async (req, res) => {
  try {
    const { texte } = req.body;

    if (!texte || texte.trim().length < 10) {
      return res.status(400).json({ message: 'Veuillez entrer un texte d’au moins 10 caractères.' });
    }

    const resultatIA = await traduireEnFalc(texte);

    const nouveauDoc = await Document.create({
      userId: req.userId,
      titre: resultatIA.titre || 'Document simplifié',
      originalText: texte,
      falcText: resultatIA.falcText,
      actions: resultatIA.actions || [],
      motsDifficiles: resultatIA.motsDifficiles || [],
    });

    res.status(201).json({
      message: 'Texte traduit en FALC avec succès',
      document: nouveauDoc,
    });
  } catch (err) {
    console.error('Erreur traduction FALC :', err.message);
    res.status(500).json({ message: 'Erreur lors de la traduction FALC', error: err.message });
  }
});

// Récupérer l'historique : GET /api/falc/history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

// Supprimer un document : DELETE /api/falc/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await Document.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({ message: 'Document introuvable.' });
    }
    res.json({ message: 'Document supprimé de l’historique.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

module.exports = router;