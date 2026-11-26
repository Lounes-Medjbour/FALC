let token = localStorage.getItem('falc_token') || null;
let user = JSON.parse(localStorage.getItem('falc_user') || 'null');
let isRegisterMode = false;
let currentFalcText = '';

// Éléments DOM
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const userBar = document.getElementById('user-bar');
const userNameSpan = document.getElementById('user-name');

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const nomGroup = document.getElementById('nom-group');
const authForm = document.getElementById('auth-form');
const authSubmit = document.getElementById('auth-submit');
const authError = document.getElementById('auth-error');

const prefFontSize = document.getElementById('pref-font-size');
const prefFontFamily = document.getElementById('pref-font-family');
const prefContrast = document.getElementById('pref-contrast');

const sourceText = document.getElementById('source-text');
const translateBtn = document.getElementById('translate-btn');
const loadingMsg = document.getElementById('loading-msg');
const translateError = document.getElementById('translate-error');

const resultCard = document.getElementById('result-card');
const resTitle = document.getElementById('res-title');
const resFalcText = document.getElementById('res-falc-text');
const resActionsBox = document.getElementById('res-actions-box');
const resActionsList = document.getElementById('res-actions-list');
const resWordsBox = document.getElementById('res-words-box');
const resWordsList = document.getElementById('res-words-list');
const speakBtn = document.getElementById('speak-btn');

const historyList = document.getElementById('history-list');
const historyEmpty = document.getElementById('history-empty');

// Basculer entre Connexion et Inscription
tabLogin.addEventListener('click', () => {
  isRegisterMode = false;
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  nomGroup.classList.add('hidden');
  authSubmit.textContent = 'Se connecter';
  authError.classList.add('hidden');
});

tabRegister.addEventListener('click', () => {
  isRegisterMode = true;
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  nomGroup.classList.remove('hidden');
  authSubmit.textContent = 'Créer mon compte';
  authError.classList.add('hidden');
});

// Soumission Connexion / Inscription
authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.classList.add('hidden');

  const endpoint = isRegisterMode ? '/api/auth/register' : '/api/auth/login';
  const payload = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
  };
  if (isRegisterMode) {
    payload.nom = document.getElementById('nom').value;
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Erreur d’authentification');
    }

    token = data.token;
    user = data.user;
    localStorage.setItem('falc_token', token);
    localStorage.setItem('falc_user', JSON.stringify(user));
    initApp();
  } catch (err) {
    authError.textContent = err.message;
    authError.classList.remove('hidden');
  }
});

// Déconnexion
document.getElementById('logout-btn').addEventListener('click', () => {
  window.speechSynthesis.cancel();
  localStorage.removeItem('falc_token');
  localStorage.removeItem('falc_user');
  token = null;
  user = null;
  authSection.classList.remove('hidden');
  appSection.classList.add('hidden');
  userBar.classList.add('hidden');
});

// Appliquer les préférences visuelles
function applyPreferences(prefs) {
  if (!prefs) return;
  document.body.classList.remove('size-large', 'size-xlarge', 'font-dyslexic', 'high-contrast');

  if (prefs.fontSize === 'large') document.body.classList.add('size-large');
  if (prefs.fontSize === 'xlarge') document.body.classList.add('size-xlarge');
  if (prefs.fontFamily === 'dyslexic') document.body.classList.add('font-dyslexic');
  if (prefs.highContrast) document.body.classList.add('high-contrast');

  prefFontSize.value = prefs.fontSize || 'medium';
  prefFontFamily.value = prefs.fontFamily || 'sans-serif';
  prefContrast.textContent = `Contraste élevé : ${prefs.highContrast ? 'Activé' : 'Désactivé'}`;
}

// Sauvegarder les préférences dans MongoDB
async function savePreferences(updatedFields) {
  const newPrefs = { ...(user.preferences || {}), ...updatedFields };
  user.preferences = newPrefs;
  localStorage.setItem('falc_user', JSON.stringify(user));
  applyPreferences(newPrefs);

  await fetch('/api/auth/preferences', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(newPrefs),
  });
}

prefFontSize.addEventListener('change', () => savePreferences({ fontSize: prefFontSize.value }));
prefFontFamily.addEventListener('change', () => savePreferences({ fontFamily: prefFontFamily.value }));
prefContrast.addEventListener('click', () => {
  const current = Boolean(user.preferences && user.preferences.highContrast);
  savePreferences({ highContrast: !current });
});

// Bouton d'exemple pour la démo
document.getElementById('fill-example-btn').addEventListener('click', () => {
  sourceText.value =
    "Conformément à l'article 12, votre dossier fait l'objet d'une suspension provisoire dans l'attente de la transmission de votre justificatif de domicile datant de moins de trois mois, faute de quoi vos droits seront caducs au 30 du mois.";
});

// Afficher un document FALC
function displayDocument(doc) {
  window.speechSynthesis.cancel();
  speakBtn.textContent = '🔊 Écouter le texte';

  resTitle.textContent = doc.titre || 'Texte en FALC';
  resFalcText.textContent = doc.falcText;
  currentFalcText = `${doc.titre}. ${doc.falcText}`;

  // Actions
  resActionsList.innerHTML = '';
  if (doc.actions && doc.actions.length > 0) {
    doc.actions.forEach((act) => {
      const li = document.createElement('li');
      li.textContent = act;
      resActionsList.appendChild(li);
    });
    resActionsBox.classList.remove('hidden');
  } else {
    resActionsBox.classList.add('hidden');
  }

  // Mots difficiles
  resWordsList.innerHTML = '';
  if (doc.motsDifficiles && doc.motsDifficiles.length > 0) {
    doc.motsDifficiles.forEach((item) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${item.mot} : `;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(item.definition));
      resWordsList.appendChild(li);
    });
    resWordsBox.classList.remove('hidden');
  } else {
    resWordsBox.classList.add('hidden');
  }

  resultCard.classList.remove('hidden');
  resultCard.scrollIntoView({ behavior: 'smooth' });
}

// Traduction FALC
translateBtn.addEventListener('click', async () => {
  translateError.classList.add('hidden');
  const texte = sourceText.value.trim();

  if (texte.length < 10) {
    translateError.textContent = 'Veuillez coller un texte d’au moins 10 caractères.';
    translateError.classList.remove('hidden');
    return;
  }

  translateBtn.disabled = true;
  loadingMsg.classList.remove('hidden');

  try {
    const res = await fetch('/api/falc/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ texte }),
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Erreur lors de la traduction');
    }

    displayDocument(data.document);
    loadHistory();
  } catch (err) {
    translateError.textContent = err.message;
    translateError.classList.remove('hidden');
  } finally {
    translateBtn.disabled = false;
    loadingMsg.classList.add('hidden');
  }
});

// Synthèse vocale (Web Speech API)
speakBtn.addEventListener('click', () => {
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    speakBtn.textContent = '🔊 Écouter le texte';
    return;
  }

  const utterance = new SpeechSynthesisUtterance(currentFalcText);
  utterance.lang = 'fr-FR';
  utterance.rate = 0.92;
  utterance.onend = () => {
    speakBtn.textContent = '🔊 Écouter le texte';
  };

  speakBtn.textContent = '⏹️ Arrêter la lecture';
  window.speechSynthesis.speak(utterance);
});

// Charger l'historique depuis MongoDB
async function loadHistory() {
  try {
    const res = await fetch('/api/falc/history', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const docs = await res.json();

    historyList.innerHTML = '';
    if (!Array.isArray(docs) || docs.length === 0) {
      historyEmpty.classList.remove('hidden');
      return;
    }

    historyEmpty.classList.add('hidden');
    docs.forEach((doc) => {
      const item = document.createElement('div');
      item.className = 'history-item';

      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = doc.titre;
      const date = document.createElement('p');
      date.className = 'muted';
      date.textContent = new Date(doc.createdAt).toLocaleDateString('fr-FR');
      info.appendChild(title);
      info.appendChild(date);

      const btns = document.createElement('div');
      btns.className = 'controls';

      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn-secondary';
      openBtn.textContent = 'Relire';
      openBtn.onclick = () => displayDocument(doc);

      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-danger';
      delBtn.textContent = 'Supprimer';
      delBtn.onclick = async () => {
        await fetch(`/api/falc/${doc._id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        loadHistory();
      };

      btns.appendChild(openBtn);
      btns.appendChild(delBtn);
      item.appendChild(info);
      item.appendChild(btns);
      historyList.appendChild(item);
    });
  } catch (err) {
    console.error('Erreur historique :', err);
  }
}

// Initialisation au chargement
function initApp() {
  if (!token || !user) return;
  authSection.classList.add('hidden');
  appSection.classList.remove('hidden');
  userBar.classList.remove('hidden');
  userNameSpan.textContent = `Bonjour, ${user.nom}`;
  applyPreferences(user.preferences);
  loadHistory();
}

initApp();