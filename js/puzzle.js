// =============================================================
//  SFIDA 1: BLOCK PUZZLE
//  Griglia 8x8. Ci sono 3 pezzi alla volta da trascinare sulla
//  griglia; ogni riga o colonna piena si svuota e dà punti.
// =============================================================
const Puzzle = (function () {
  const N = 8;          // lato della griglia
  const GAP = 3;        // spazio tra le celle (uguale al CSS)
  const COLORI = ["#d62839", "#e0b23a", "#2a9d5c", "#c8ccd2"];

  // Ogni forma è una lista di celle [riga, colonna]
  const FORME = [
    [[0, 0]],
    [[0, 0], [0, 1]], [[0, 0], [1, 0]],
    [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 1], [1, 1], [2, 1], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [1, 0]], [[0, 0], [0, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 1], [0, 2], [1, 0], [1, 1]],
  ];

  let griglia, celle, pezzi, punti, obiettivo, completato, alCompletamento;
  let elGriglia, elVassoio, elPunti, elBarra;
  let trascina = null; // stato del trascinamento in corso

  // ---------- Avvio ----------
  function avvia(opzioni) {
    obiettivo = opzioni.obiettivo;
    alCompletamento = opzioni.alCompletamento;
    elGriglia = document.getElementById("griglia");
    elVassoio = document.getElementById("vassoio");
    elPunti = document.getElementById("punti");
    elBarra = document.getElementById("barra-punti");
    document.getElementById("obiettivo").textContent = obiettivo;

    griglia = Array.from({ length: N }, () => Array(N).fill(null));
    punti = 0;
    completato = false;
    costruisciGriglia();
    nuoviPezzi();
    aggiornaPunti();
  }

  function costruisciGriglia() {
    elGriglia.innerHTML = "";
    celle = [];
    for (let r = 0; r < N; r++) {
      celle.push([]);
      for (let c = 0; c < N; c++) {
        const d = document.createElement("div");
        d.className = "cella";
        elGriglia.appendChild(d);
        celle[r].push(d);
      }
    }
  }

  function disegnaGriglia() {
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const d = celle[r][c];
        d.className = "cella" + (griglia[r][c] ? " piena" : "");
        d.style.setProperty("--col", griglia[r][c] || "transparent");
      }
  }

  // ---------- Pezzi nel vassoio ----------
  function pezzoCasuale() {
    return {
      forma: FORME[Math.floor(Math.random() * FORME.length)],
      colore: COLORI[Math.floor(Math.random() * COLORI.length)],
    };
  }

  function nuoviPezzi() {
    pezzi = [pezzoCasuale(), pezzoCasuale(), pezzoCasuale()];
    disegnaVassoio();
  }

  // Crea l'elemento HTML di un pezzo con celle di lato "cs" pixel
  function creaPezzo(p, cs) {
    const righe = Math.max(...p.forma.map((x) => x[0])) + 1;
    const colonne = Math.max(...p.forma.map((x) => x[1])) + 1;
    const el = document.createElement("div");
    el.className = "pezzo";
    el.style.setProperty("--cs", cs + "px");
    el.style.gridTemplateColumns = `repeat(${colonne}, ${cs}px)`;
    el.style.gap = (cs > 25 ? GAP : 2) + "px";
    for (let r = 0; r < righe; r++)
      for (let c = 0; c < colonne; c++) {
        const b = document.createElement("div");
        const pieno = p.forma.some(([rr, cc]) => rr === r && cc === c);
        b.className = pieno ? "blocco" : "vuoto";
        if (pieno) b.style.setProperty("--col", p.colore);
        el.appendChild(b);
      }
    return el;
  }

  function disegnaVassoio() {
    elVassoio.innerHTML = "";
    const larghezzaSlot = elVassoio.clientWidth / 3 || 120;
    const cs = Math.max(14, Math.min(24, Math.floor(larghezzaSlot / 6)));
    pezzi.forEach((p, i) => {
      const slot = document.createElement("div");
      slot.className = "slot";
      if (p) {
        const el = creaPezzo(p, cs);
        if (!entraDaQualcheParte(p)) el.classList.add("non-entra");
        el.addEventListener("pointerdown", (e) => inizioTrascina(e, i, el));
        slot.appendChild(el);
      }
      elVassoio.appendChild(slot);
    });
  }

  // ---------- Regole ----------
  function puoPosare(p, r0, c0) {
    return p.forma.every(([r, c]) => {
      const R = r0 + r, C = c0 + c;
      return R >= 0 && R < N && C >= 0 && C < N && !griglia[R][C];
    });
  }

  function entraDaQualcheParte(p) {
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) if (puoPosare(p, r, c)) return true;
    return false;
  }

  // Restituisce le righe e colonne che sarebbero complete
  function lineeComplete(g) {
    const righe = [], colonne = [];
    for (let i = 0; i < N; i++) {
      if (g[i].every(Boolean)) righe.push(i);
      if (g.every((riga) => riga[i])) colonne.push(i);
    }
    return { righe, colonne };
  }

  // ---------- Trascinamento (funziona con dito e mouse) ----------
  function latoCella() {
    const rect = elGriglia.getBoundingClientRect();
    const interno = rect.width - 2 * 6 - 2 * 2; // padding + bordo
    return (interno - GAP * (N - 1)) / N;
  }

  function inizioTrascina(e, indice, elOriginale) {
    if (completato) return;
    e.preventDefault();
    const cs = latoCella();
    const clone = creaPezzo(pezzi[indice], cs);
    clone.style.gap = GAP + "px";
    clone.classList.add("trascinato");
    document.body.appendChild(clone);
    elOriginale.style.opacity = "0.2";

    const w = clone.offsetWidth, h = clone.offsetHeight;
    // Con il dito il pezzo sta sopra il dito, così si vede dove va
    const sopra = e.pointerType === "mouse" ? h / 2 : h + 40;
    trascina = { indice, clone, elOriginale, cs, dx: w / 2, dy: sopra, pos: null };
    muovi(e);

    addEventListener("pointermove", muovi);
    addEventListener("pointerup", rilascia);
    addEventListener("pointercancel", rilascia);
  }

  function muovi(e) {
    if (!trascina) return;
    const { clone, cs, dx, dy, indice } = trascina;
    const x = e.clientX - dx, y = e.clientY - dy;
    clone.style.left = x + "px";
    clone.style.top = y + "px";

    // Da coordinate dello schermo a riga/colonna della griglia
    const rect = elGriglia.getBoundingClientRect();
    const passo = cs + GAP;
    const c0 = Math.round((x - rect.left - 8) / passo);
    const r0 = Math.round((y - rect.top - 8) / passo);
    const p = pezzi[indice];
    trascina.pos = puoPosare(p, r0, c0) ? [r0, c0] : null;
    mostraAnteprima(p, trascina.pos);
  }

  function mostraAnteprima(p, pos) {
    disegnaGriglia();
    if (!pos) return;
    const prova = griglia.map((r) => r.slice());
    p.forma.forEach(([r, c]) => {
      celle[pos[0] + r][pos[1] + c].classList.add("ok");
      prova[pos[0] + r][pos[1] + c] = p.colore;
    });
    // Evidenzia le linee che verrebbero completate
    const { righe, colonne } = lineeComplete(prova);
    righe.forEach((r) => celle[r].forEach((d) => d.classList.add("in-linea")));
    colonne.forEach((c) => celle.forEach((riga) => riga[c].classList.add("in-linea")));
  }

  function rilascia() {
    removeEventListener("pointermove", muovi);
    removeEventListener("pointerup", rilascia);
    removeEventListener("pointercancel", rilascia);
    if (!trascina) return;
    const { clone, elOriginale, indice, pos } = trascina;
    clone.remove();
    elOriginale.style.opacity = "";
    trascina = null;
    if (pos) posa(indice, pos);
    else disegnaGriglia();
  }

  // ---------- Posare un pezzo ----------
  function posa(indice, [r0, c0]) {
    const p = pezzi[indice];
    p.forma.forEach(([r, c]) => (griglia[r0 + r][c0 + c] = p.colore));
    punti += p.forma.length;
    pezzi[indice] = null;
    Suoni.piazza();
    disegnaGriglia();

    const { righe, colonne } = lineeComplete(griglia);
    const n = righe.length + colonne.length;
    if (n > 0) {
      // Più linee insieme = bonus: 1 linea 20, 2 linee 60, 3 linee 120...
      punti += 10 * n * (n + 1);
      Suoni.riga(n);
      const daSvuotare = new Set();
      righe.forEach((r) => { for (let c = 0; c < N; c++) daSvuotare.add(r * N + c); });
      colonne.forEach((c) => { for (let r = 0; r < N; r++) daSvuotare.add(r * N + c); });
      daSvuotare.forEach((k) => celle[Math.floor(k / N)][k % N].classList.add("esplode"));
      if (n >= 2) mostraAvviso("avviso-puzzle", n >= 3 ? "Fantastica! 🌟" : "Combo! ✨", 900);
      setTimeout(() => {
        daSvuotare.forEach((k) => (griglia[Math.floor(k / N)][k % N] = null));
        disegnaGriglia();
        dopoMossa();
      }, 420);
    } else {
      dopoMossa();
    }
    aggiornaPunti();
  }

  function dopoMossa() {
    if (pezzi.every((p) => !p)) nuoviPezzi();
    else disegnaVassoio();

    if (punti >= obiettivo && !completato) {
      completato = true;
      Suoni.vittoria();
      festa();
      mostraAvviso("avviso-puzzle", "Ce l'hai fatta! 🎉<br>Ti aspetta una sorpresa...", 2200);
      setTimeout(alCompletamento, 2400);
      return;
    }

    // Nessun pezzo entra più: si pulisce la griglia ma i punti restano
    const restanti = pezzi.filter(Boolean);
    if (restanti.length && !restanti.some(entraDaQualcheParte)) {
      mostraAvviso("avviso-puzzle", "Niente più spazio!<br>Pulisco la griglia, i punti restano 😉", 2000);
      setTimeout(() => {
        griglia = Array.from({ length: N }, () => Array(N).fill(null));
        disegnaGriglia();
        disegnaVassoio();
      }, 2000);
    }
  }

  function aggiornaPunti() {
    elPunti.textContent = punti;
    elBarra.style.width = Math.min(100, (punti / obiettivo) * 100) + "%";
  }

  return { avvia };
})();
