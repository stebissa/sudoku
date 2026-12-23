// =============================================================
//  APP: collega le schermate e ricorda i progressi
// =============================================================

// ---------- Utilità usate da tutte le sfide ----------

// Mostra un messaggio al centro per "ms" millisecondi
function mostraAvviso(id, html, ms = 1500) {
  const el = document.getElementById(id);
  el.innerHTML = html;
  el.classList.add("visibile");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("visibile"), ms);
}

// Pioggia di stelline e cuori
function festa(quanti = 40) {
  const box = document.getElementById("festa");
  const simboli = ["⭐", "✨", "❤", "🎁", "❄"];
  for (let i = 0; i < quanti; i++) {
    const s = document.createElement("span");
    s.className = "coriandolo";
    s.textContent = simboli[i % simboli.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    s.style.animationDelay = Math.random() * 0.8 + "s";
    s.style.fontSize = 1 + Math.random() * 1.2 + "rem";
    box.appendChild(s);
    setTimeout(() => s.remove(), 5000);
  }
}

// ---------- Progressi salvati sul telefono ----------
// Il numero indica quante sfide sono state superate (0..3).
// localStorage conserva il dato anche se lei chiude la pagina.
const CHIAVE = "natale-pupa-progressi";
const Progressi = {
  leggi: () => parseInt(localStorage.getItem(CHIAVE) || "-1", 10), // -1 = busta non aperta
  salva: (n) => { if (n > Progressi.leggi()) localStorage.setItem(CHIAVE, n); },
};
// Per ricominciare da zero durante le prove: aggiungi ?reset all'indirizzo
if (location.search.includes("reset")) {
  localStorage.removeItem(CHIAVE);
  localStorage.removeItem("natale-pupa-password");
  history.replaceState(null, "", location.pathname);
}

// ---------- Navigazione tra schermate ----------
function vai(nome) {
  document.querySelectorAll(".schermata").forEach((s) => s.classList.remove("attiva"));
  document.getElementById("s-" + nome).classList.add("attiva");
  if (nome === "percorso") disegnaPercorso();
}
document.querySelectorAll("[data-vai]").forEach((b) =>
  b.addEventListener("click", () => vai(b.dataset.vai))
);

// ---------- Le tappe del percorso ----------
const TAPPE = [
  { icona: "🧩", titolo: "Sfida 1", desc: "Incastra i regali", avvia: avviaPuzzle },
  { icona: "📸", titolo: "Sfida 2", desc: "Il memory dei ricordi", avvia: avviaMemory },
  { icona: "🎄", titolo: "Sfida 3", desc: "Le lucine dell'albero", avvia: avviaLucine },
  { icona: "💌", titolo: "Il tuo regalo", desc: "Una lettera per te", avvia: avviaLettera },
];

function disegnaPercorso() {
  const superate = Math.max(0, Progressi.leggi());
  const lista = document.getElementById("tappe");
  lista.innerHTML = "";
  TAPPE.forEach((t, i) => {
    const li = document.createElement("li");
    const stato = i < superate ? "fatta" : i === superate ? "corrente" : "bloccata";
    li.className = "tappa " + stato;
    li.innerHTML = `
      <div class="icona">${t.icona}</div>
      <div><div class="titolo">${t.titolo}</div><div class="desc">${t.desc}</div></div>
      <div class="stato">${stato === "fatta" ? "✅" : stato === "bloccata" ? "🔒" : "▶"}</div>`;
    if (stato !== "bloccata") li.addEventListener("click", t.avvia);
    lista.appendChild(li);
  });
}

// ---------- Busta ----------
document.querySelectorAll(".nome").forEach((el) => (el.textContent = CONFIG.nome));
document.getElementById("testo-intro").textContent = CONFIG.bigliettoIntro;

document.getElementById("sigillo").addEventListener("click", () => {
  if (!SEGRETO) { document.getElementById("password").focus(); return; }
  const busta = document.getElementById("busta");
  busta.classList.add("aperta");
  document.getElementById("sugg-busta").style.visibility = "hidden";
  Suoni.vittoria();
  setTimeout(() => busta.classList.add("via"), 1700);
  setTimeout(() => document.getElementById("biglietto").classList.add("visibile"), 2100);
});
document.getElementById("btn-inizia").addEventListener("click", () => {
  Progressi.salva(0);
  vai("percorso");
});

// ---------- Sfide ----------
function avviaPuzzle() {
  vai("puzzle");
  // Aspetto che la schermata sia visibile per misurare la griglia
  requestAnimationFrame(() =>
    Puzzle.avvia({
      obiettivo: CONFIG.puzzle.punteggioObiettivo,
      alCompletamento: () => { Progressi.salva(1); avviaGalleria(); },
    })
  );
}

function avviaGalleria() {
  const foto = SEGRETO.galleria;
  let i = 0;
  const img = document.getElementById("foto-galleria");
  const puntini = document.getElementById("puntini");
  puntini.innerHTML = foto.map(() => "<span></span>").join("");

  function mostra() {
    img.classList.remove("entra");
    void img.offsetWidth; // trucco per far ripartire l'animazione
    img.src = foto[i].src;
    img.classList.add("entra");
    document.getElementById("didascalia-galleria").textContent = foto[i].didascalia || "";
    [...puntini.children].forEach((p, k) => p.classList.toggle("on", k === i));
  }
  document.getElementById("gal-prec").onclick = () => { i = (i - 1 + foto.length) % foto.length; mostra(); };
  document.getElementById("gal-succ").onclick = () => { i = (i + 1) % foto.length; mostra(); };
  document.getElementById("gal-continua").onclick = () => vai("percorso");

  // Scorrimento col dito
  let inizioX = null;
  img.parentElement.onpointerdown = (e) => (inizioX = e.clientX);
  img.parentElement.onpointerup = (e) => {
    if (inizioX === null) return;
    const d = e.clientX - inizioX;
    if (Math.abs(d) > 40) (d < 0 ? document.getElementById("gal-succ") : document.getElementById("gal-prec")).click();
    inizioX = null;
  };

  mostra();
  vai("galleria");
}

function avviaMemory() {
  vai("memory");
  Memory.avvia({
    foto: SEGRETO.memory,
    alCompletamento: () => { Progressi.salva(2); vai("percorso"); },
  });
}

function avviaLucine() {
  vai("lucine");
  Lucine.avvia({
    frase: CONFIG.lucine.frase,
    lunghezzaIniziale: CONFIG.lucine.lunghezzaIniziale,
    alCompletamento: () => { Progressi.salva(3); avviaLettera(); },
  });
}

// ---------- Lettera finale: la macchina da scrivere ----------
let musica = null;
function avviaLettera() {
  vai("lettera");
  const scena = document.getElementById("scena-macchina");
  const foglio = document.getElementById("foglio");
  const firma = document.getElementById("firma");
  const btn = document.getElementById("btn-percorso-fine");
  scena.classList.remove("nascosto", "via");
  foglio.classList.add("nascosto");
  firma.classList.remove("visibile");
  btn.classList.remove("visibile");

  if (CONFIG.musica && !musica) {
    musica = new Audio(CONFIG.musica);
    musica.loop = true;
  }
  if (musica) musica.play().catch(() => {});

  Macchina.scrivi(SEGRETO.lettera, () => {
    // Finito: il foglio esce dalla macchina e diventa la lettera da leggere
    scena.classList.add("via");
    setTimeout(() => {
      scena.classList.add("nascosto");
      document.getElementById("testo-lettera").textContent = SEGRETO.lettera;
      firma.textContent = SEGRETO.firma;
      foglio.classList.remove("nascosto");
      foglio.scrollTop = 0;
      firma.classList.add("visibile");
      btn.classList.add("visibile");
      festa(30);
    }, 1100);
  });
}

// ---------- Password ----------
// SEGRETO contiene foto, didascalie e lettera decifrate
let SEGRETO = null;
const CHIAVE_PW = "natale-pupa-password";
const serratura = document.getElementById("serratura");
const campoPw = document.getElementById("password");
const errorePw = document.getElementById("errore-pw");
document.getElementById("domanda").textContent = CONFIG.domanda;
campoPw.placeholder = CONFIG.suggerimentoPassword;

function sbloccato(manifesto, password) {
  SEGRETO = manifesto;
  // La password resta salvata sul suo telefono: non deve riscriverla ogni volta
  localStorage.setItem(CHIAVE_PW, password);
  serratura.classList.add("nascosto");
  if (Progressi.leggi() >= 0) vai("percorso"); // busta già aperta in passato
  else document.getElementById("sugg-busta").classList.remove("nascosto");
}

serratura.addEventListener("submit", async (e) => {
  e.preventDefault();
  const password = campoPw.value;
  if (!password.trim()) return;
  errorePw.textContent = "Controllo... 🔐";
  campoPw.blur();
  try {
    const manifesto = await Cripto.sblocca(password);
    if (manifesto) {
      errorePw.textContent = "";
      Suoni.vittoria();
      sbloccato(manifesto, password);
    } else {
      Suoni.errore();
      errorePw.textContent = "Mmm, non è giusta. Riprova ❤";
      serratura.classList.remove("sbagliata");
      void serratura.offsetWidth;
      serratura.classList.add("sbagliata");
    }
  } catch (err) {
    errorePw.textContent = "Problema di connessione, riprova tra poco";
    console.error(err);
  }
});

// ---------- All'apertura ----------
// Se la password è già salvata la si riprova in automatico
(async function avvio() {
  const salvata = localStorage.getItem(CHIAVE_PW);
  if (salvata) {
    try {
      const manifesto = await Cripto.sblocca(salvata);
      if (manifesto) return sbloccato(manifesto, salvata);
    } catch (err) { console.error(err); }
    localStorage.removeItem(CHIAVE_PW);
  }
  serratura.classList.remove("nascosto");
})();
