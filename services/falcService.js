async function traduireEnFalc(texteOriginal) {
  const promptSysteme = `Tu es un expert de la méthode FALC (Facile À Lire et à Comprendre).
Ta mission est de transformer un texte complexe en un texte très simple pour des personnes ayant des troubles cognitifs, une dyslexie ou un TDAH.

Règles FALC obligatoires :
- Utilise des phrases très courtes (10 à 15 mots maximum).
- Une seule idée par phrase.
- Utilise des mots simples de la vie de tous les jours.
- Évite le jargon administratif, juridique ou médical.
- Utilise la voix active et adresse-toi directement au lecteur ("vous").
- Aère le texte avec des sauts de ligne.

Réponds UNIQUEMENT avec un objet JSON valide respectant exactement cette structure :
{
  "titre": "Un titre court et clair de 3 à 6 mots",
  "falcText": "Le texte complet traduit en FALC",
  "actions": ["Action concrète 1 à faire", "Action concrète 2 à faire"],
  "motsDifficiles": [
    { "mot": "Mot compliqué du texte d'origine", "definition": "Explication très simple en une phrase" }
  ]
}
Si aucune action n'est demandée dans le texte, renvoie un tableau vide [] pour "actions".`;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: promptSysteme },
        { role: 'user', content: `Voici le texte à traduire en FALC :\n\n${texteOriginal}` },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erreur API Groq (${response.status}) : ${errorText}`);
  }

  const data = await response.json();
  const contenu = data.choices[0].message.content;
  const jsonMatch = contenu.match(/\{[\s\S]*\}/);
  return JSON.parse(jsonMatch ? jsonMatch[0] : contenu);
}

module.exports = { traduireEnFalc };
