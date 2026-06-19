// ==========================================
// CONFIGURATION ET BASE DE DONNÉES RECETTES
// ==========================================
const listOfPlats = [
  { id: 1, emoji: "🍝", color: "#FFF3E0", nom: "Pâtes Carbonara Maison", desc: "Spaghetti, lardons fumés, pecorino romano, œufs frais. La vraie recette romaine.", temps: "18 min", prix: 7.90, categorie: "rapide" },
  { id: 2, emoji: "🍗", color: "#E8F5E9", nom: "Poulet Mariné au Citron", desc: "Filets de poulet français, citron confit, herbes de Provence, pommes de terre grenailles.", temps: "25 min", prix: 9.50, categorie: "famille" },
  { id: 3, emoji: "🥗", color: "#E3F2FD", nom: "Wok de Légumes Thaï", desc: "Légumes croquants sauvages, sauce thaï maison, riz jasmin, coriandre fraîche.", temps: "15 min", prix: 6.90, categorie: "veggie" },
  { id: 4, emoji: "🍛", color: "#FCE4EC", nom: "Curry Doux Pois Chiches", desc: "Pois chiches, lait de coco, curry doux, pousses d'épinards frais, pain naan.", temps: "22 min", prix: 8.20, categorie: "veggie" }
];

const recipesDataDetails = {
  "Pâtes Carbonara Maison": {
    emoji: "🍝",
    ingredients: [
      { name: "Spaghetti Premium", qty: "200g" },
      { name: "Lardons fumés de qualité", qty: "120g" },
      { name: "Pecorino Romano AOP", qty: "60g" },
      { name: "Œufs frais entiers", qty: "3 pcs" }
    ],
    steps: [
      "Plonger les spaghetti dans l'eau salée frémissante pendant 8 min.",
      "Faire rissoler les lardons à sec dans une poêle bien chaude.",
      "Fouetter énergiquement les jaunes d'œufs avec le Pecorino râpé et du poivre noir.",
      "Mélanger hors du feu les pâtes avec les lardons, verser la crème d'œufs et l'eau de cuisson."
    ]
  },
  "Poulet Mariné au Citron": {
    emoji: "🍗",
    ingredients: [
      { name: "Filets de poulet fermier", qty: "300g" },
      { name: "Citrons jaunes confits", qty: "2 pcs" },
      { name: "Pommes de terre grenailles", qty: "400g" },
      { name: "Gousses d'ail & Romarin", qty: "PM" }
    ],
    steps: [
      "Découper le poulet et le laisser mariner avec de l'huile, de l'ail et du jus de citron.",
      "Faire dorer les pommes grenailles coupées en deux au beurre pendant 15 min.",
      "Ajouter les cubes de poulet et faire caraméliser le tout pendant 10 min.",
      "Saupoudrer de romarin frais avant de dresser."
    ]
  },
  "Wok de Légumes Thaï": {
    emoji: "🥗",
    ingredients: [
      { name: "Émincé de brocolis & poivrons", qty: "250g" },
      { name: "Julienne fine de carottes", qty: "120g" },
      { name: "Riz Jasmin parfumé", qty: "150g" },
      { name: "Sauce soja & huiles thaï", qty: "1 flacon" }
    ],
    steps: [
      "Lancer la cuisson du riz jasmin à l'étouffée (11 min).",
      "Faire chauffer un filet d'huile dans un wok à feu très vif.",
      "Saisir les légumes pendant 5 minutes sans cesser de remuer.",
      "Ajouter la sauce thaï liquide et laisser enrober 2 minutes."
    ]
  },
  "Curry Doux Pois Chiches": {
    emoji: "🍛",
    ingredients: [
      { name: "Pois chiches cuits bios", qty: "400g" },
      { name: "Lait de coco crémeux", qty: "200ml" },
      { name: "Pousses d'épinards frais", qty: "80g" },
      { name: "Pains Naans à réchauffer", qty: "2 pcs" }
    ],
    steps: [
      "Faire revenir un oignon émincé avec le mélange d'épices douces.",
      "Ajouter les pois chiches égouttés et remuer doucement.",
      "Verser le lait de coco et laisser mijoter à petit feu pendant 12 minutes.",
      "Incorporer les jeunes pousses d'épinards et passer les naans au grille-pain."
    ]
  }
};

// ÉTAT GLOBAL DE L'APPLICATION
let panier = [];
let totalIngr = 0;
let checkedCount = 0;
let userConnecte = null; // Contiendra le prénom de l'utilisateur si connecté

// Initialiser le catalogue
function initCatalog() {
  const container = document.getElementById('plats-container');
  if (!container) return;
  renderCards(listOfPlats);
}

function renderCards(liste) {
  const container = document.getElementById('plats-container');
  container.innerHTML = liste.map(p => `
    <div class="plat-card" onclick="ouvrirModaleRecette(${p.id})">
      <div class="plat-img-box" style="background: ${p.color}">${p.emoji}</div>
      <div class="plat-info">
        <div>
          <div class="plat-name">${p.nom}</div>
          <div class="plat-meta">⏱ ${p.temps} · Coffret Ingrédients</div>
        </div>
        <div class="plat-footer-row">
          <span class="plat-price">${p.prix.toFixed(2)} €</span>
          <button class="btn-add" onclick="event.stopPropagation(); ajouterAuPanier(${p.id})">+ Ajouter</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Filtrage
function filterPlats(categorie, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const filtered = categorie === 'tous' ? listOfPlats : listOfPlats.filter(p => p.categorie === categorie);
  renderCards(filtered);
}

// Navigation mobile
function navTo(pageId, element) {
  document.querySelectorAll('.app-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  
  document.getElementById(pageId).classList.add('active');
  if (element) element.classList.add('active');

  if (pageId === 'page-cart') refreshPanierView();
}

// Modale détails recettes
function ouvrirModaleRecette(id) {
  const p = listOfPlats.find(item => item.id === id);
  const detail = recipesDataDetails[p.nom];
  const box = document.getElementById('modal-data');
  box.innerHTML = `
    <div style="font-size:42px; text-align:center; margin-bottom:4px;">${p.emoji}</div>
    <h3 style="font-family:'Poppins'; text-align:center; font-size:16px;">${p.nom}</h3>
    <p style="font-size:12px; text-align:center; color:var(--gray); margin-bottom:14px; padding:0 10px;">${p.desc}</p>
    <div style="font-weight:700; font-size:12px; margin-bottom:6px; color:var(--green);">🧺 Liste des ingrédients inclus :</div>
    <div style="font-size:12px; background:var(--gray-light); padding:10px; border-radius:10px; margin-bottom:14px;">
      ${detail.ingredients.map(i => `• ${i.name} (${i.qty})<br>`).join('')}
    </div>
    <div style="font-weight:700; font-size:12px; margin-bottom:6px; color:var(--green);">⏱ Aperçu des étapes :</div>
    <div>
      ${detail.steps.map((s, index) => `<div class="recipe-modal-step"><span class="recipe-modal-step-num">${index+1}</span><span>${s}</span></div>`).join('')}
    </div>
  `;
  document.getElementById('recipe-modal').classList.add('show');
}

function closeRecipe() {
  document.getElementById('recipe-modal').classList.remove('show');
}

// Gestion panier logique
function ajouterAuPanier(id) {
  const existing = panier.find(item => item.id === id);
  if (existing) { existing.qty++; } 
  else {
    const p = listOfPlats.find(item => item.id === id);
    panier.push({ ...p, qty: 1 });
  }
  updateBadgeCount();
  showToast("Ajouté au panier ! 🛒");
}

function updateBadgeCount() {
  const total = panier.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('badge-count').textContent = total;
}

function alterQty(id, delta) {
  const target = panier.find(item => item.id === id);
  if (!target) return;
  target.qty += delta;
  if (target.qty <= 0) { panier = panier.filter(item => item.id !== id); }
  refreshPanierView();
  updateBadgeCount();
}

function refreshPanierView() {
  const list = document.getElementById('cart-list');
  const optionBlock = document.getElementById('cart-options-block');
  
  if (panier.length === 0) {
    list.innerHTML = `<div style="text-align:center; padding:40px; color:var(--gray); font-size:13px;">Votre panier est vide...</div>`;
    optionBlock.style.display = 'none';
    return;
  }

  optionBlock.style.display = 'block';
  list.innerHTML = panier.map(p => `
    <div class="cart-item">
      <div style="font-size:26px;">${p.emoji}</div>
      <div style="flex:1;">
        <div style="font-size:13px; font-weight:700;">${p.nom}</div>
        <div style="font-size:12px; color:var(--green); font-weight:700;">${p.prix.toFixed(2)} €</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="alterQty(${p.id}, -1)">-</button>
        <span class="qty-val">${p.qty} pers.</span>
        <button class="qty-btn" onclick="alterQty(${p.id}, 1)">+</button>
      </div>
    </div>
  `).join('');

  // Vérification de la connexion pour débloquer le paiement
  const alertBox = document.getElementById('cart-auth-alert');
  const secureFields = document.getElementById('checkout-secure-fields');

  if (userConnecte) {
    alertBox.style.display = 'none';
    secureFields.style.opacity = '1';
    secureFields.style.pointerEvents = 'auto';
  } else {
    alertBox.style.display = 'flex';
    secureFields.style.opacity = '0.3';
    secureFields.style.pointerEvents = 'none';
  }

  let computedSubtotal = panier.reduce((s, i) => s + (i.prix * i.qty), 0);
  document.getElementById('txt-subtotal').textContent = computedSubtotal.toFixed(2) + " €";
  document.getElementById('txt-total').textContent = computedSubtotal.toFixed(2) + " €";
}

function togglePlan(visible) {
  document.getElementById('plan-form').style.display = visible ? 'block' : 'none';
}

// ==========================================
// GESTION AUTHENTIFICATION (LOGIN / REGISTER)
// ==========================================
function ouvrirAuthModal() {
  document.getElementById('auth-modal').classList.add('show');
}

function fermerAuthModal() {
  document.getElementById('auth-modal').classList.remove('show');
}

function switchAuthTab(type) {
  document.querySelectorAll('.auth-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.auth-form-panel').forEach(p => p.classList.remove('active'));

  if (type === 'login') {
    document.getElementById('tab-login-btn').classList.add('active');
    document.getElementById('auth-login-form').classList.add('active');
  } else {
    document.getElementById('tab-register-btn').classList.add('active');
    document.getElementById('auth-register-form').classList.add('active');
  }
}

function executerLogin(e) {
  e.preventDefault();
  // Données fictives issues du formulaire pré-rempli
  userConnecte = "Chef"; 
  finaliserConnexion();
}

function executerRegister(e) {
  e.preventDefault();
  const prenomSaisi = document.getElementById('reg-prenom').value;
  userConnecte = prenomSaisi || "Utilisateur";
  finaliserConnexion();
}

function finaliserConnexion() {
  fermerAuthModal();
  showToast(`Bienvenue, ${userConnecte} ! 👋`);
  
  // Mettre à jour l'en-tête de l'application
  document.getElementById('btn-user-profile').textContent = `🟢 ${userConnecte}`;
  document.getElementById('btn-user-profile').style.background = "#E8F5E9";
  document.getElementById('btn-user-profile').style.color = "var(--green)";
  
  // Rafraîchir la vue du panier si on y est pour débloquer les champs
  refreshPanierView();
}


// Paiement et suivi
function validerPaiement() {
  const isPlanified = document.querySelector('input[name="retrait"]:checked').value === 'planifie';
  const labelTrack = document.getElementById('track-delivery-type');
  
  if (isPlanified) {
    const chosenDate = document.getElementById('date-pick').value || "Date choisie";
    const chosenTime = document.getElementById('time-pick').value;
    labelTrack.textContent = `Retrait Planifié : ${chosenDate} (${chosenTime})`;
  } else {
    labelTrack.textContent = "Retrait : Instantané (Prêt d'ici 15 à 30 min)";
  }

  document.getElementById('track-summary-items').innerHTML = panier.map(item => `
    <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:5px;">
      <span>${item.emoji} ${item.nom} (x${item.qty} pers.)</span>
      <span style="font-weight:700; color:var(--green);">${(item.prix * item.qty).toFixed(2)} €</span>
    </div>
  `).join('');

  panier = [];
  updateBadgeCount();

  document.getElementById('nav-track').style.display = 'flex';
  navTo('page-track', document.getElementById('nav-track'));
  runSimulationTrack();
}

function runSimulationTrack() {
  const n1 = document.getElementById('node-1');
  const n2 = document.getElementById('node-2');
  const n3 = document.getElementById('node-3');
  n1.classList.add('active'); n2.classList.remove('active'); n3.classList.remove('active');

  setTimeout(() => {
    n1.classList.remove('active'); n2.classList.add('active');
    showToast("Le traiteur emballe votre coffret ! ⏳");
  }, 4000);

  setTimeout(() => {
    n2.classList.remove('active'); n3.classList.add('active');
    showToast("Votre box est au comptoir d'accueil ! 🎉");
  }, 9000);
}

// LOGIQUE DU SCANNER
function loadScannerRecipe(key) {
  const mapping = { carbonara: "Pâtes Carbonara Maison", wok: "Wok de Légumes Thaï" };
  const realName = mapping[key];
  const data = recipesDataDetails[realName];

  document.getElementById('res-header-scan').innerHTML = `
    <div style="font-size:32px;">${data.emoji}</div>
    <div>
      <h4 style="font-size:14px; font-weight:700;">${realName}</h4>
      <p style="font-size:10px; opacity:0.9;">QR Code Authentifié ✓ Scan Réussi</p>
    </div>
  `;

  totalIngr = data.ingredients.length; checkedCount = 0;
  updateProgressBar();

  const bodyBox = document.getElementById('res-body-scan');
  bodyBox.innerHTML = `
    <div class="block-title" style="margin-top:10px;">📦 Cochez pour vérifier la boîte :</div>
    <div>${data.ingredients.map((ing, i) => `
        <div class="scan-ing-card" onclick="checkIngredientRow(this, ${i})">
          <span>${ing.name} (<strong>${ing.qty}</strong>)</span>
          <div class="check-box-circle" id="box-chk-${i}"></div>
        </div>`).join('')}</div>
    <div class="block-title" style="margin-top:12px;">👨‍🍳 Étapes de réalisation :</div>
    <div>${data.steps.map(st => `<div class="recipe-step-item" onclick="this.classList.toggle('done')">${st}</div>`).join('')}</div>
  `;

  const panel = document.getElementById('scan-result-panel');
  panel.style.display = 'block';
  setTimeout(() => panel.scrollIntoView({ behavior: 'smooth' }), 100);
}

function checkIngredientRow(cardElement, index) {
  const targetCheck = document.getElementById(`box-chk-${index}`);
  const isNowChecked = targetCheck.classList.toggle('checked');
  cardElement.style.opacity = isNowChecked ? '0.6' : '1';
  targetCheck.textContent = isNowChecked ? '✓' : '';
  checkedCount += isNowChecked ? 1 : -1;
  updateProgressBar();
}

function updateProgressBar() {
  const percent = totalIngr > 0 ? Math.round((checkedCount / totalIngr) * 100) : 0;
  document.getElementById('progress-fill').style.width = percent + '%';
  document.getElementById('progress-label').textContent = `${checkedCount} / ${totalIngr} ingrédient(s) coché(s)`;
}

function simulerScanSaisie() {
  const code = prompt("Entrez le code de l'étiquette (ex: CKT-001-CARB ou CKT-003-WOK) :");
  if (code === 'CKT-001-CARB') loadScannerRecipe('carbonara');
  else if (code === 'CKT-003-WOK') loadScannerRecipe('wok');
  else alert("Code invalide !");
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.style.display = 'block';
  setTimeout(() => t.style.display = 'none', 2500);
}

document.addEventListener("DOMContentLoaded", () => { initCatalog(); });