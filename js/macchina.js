// =============================================================
//  MACCHINA DA SCRIVERE
//  Disegno: due SVG generati qui sotto (il carrello con il rullo e
//  il corpo con nastro, aste e tastiera).
//  Animazione: scrive il testo una lettera alla volta; per ogni
//  lettera si abbassa il tasto giusto, un'asta scatta dal cesto a
//  colpire il foglio, il carrello avanza. A fine riga: campanello e
//  ritorno del carrello.
// =============================================================
const Macchina = (function () {
  const RIGHE = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM,."];
  const CENTRO = 200;          // centro orizzontale del disegno (viewBox largo 400)
  const COLPO = { x: 200, y: 22 }; // punto in cui le aste colpiscono il foglio
  // Il cesto è una mezzaluna rivolta in basso, centrata sul punto di battuta:
  // i perni delle aste stanno sul bordo, e ogni asta punta verso il centro.
  const CESTO = { r: 78, punta: 36 }; // raggio dei perni e delle punte a riposo
  const N_ASTE = 33;

  // ---------- Colori e sfumature condivisi ----------
  const defs = `
    <defs>
      <linearGradient id="gCorpo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3b3b3b"/><stop offset=".12" stop-color="#151515"/>
        <stop offset=".6" stop-color="#0b0b0b"/><stop offset="1" stop-color="#1d1d1d"/>
      </linearGradient>
      <linearGradient id="gLucido" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="gCromo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fafafa"/><stop offset=".35" stop-color="#a9a9a9"/>
        <stop offset=".55" stop-color="#e6e6e6"/><stop offset="1" stop-color="#6d6d6d"/>
      </linearGradient>
      <linearGradient id="gCromoV" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#7a7a7a"/><stop offset=".4" stop-color="#f2f2f2"/><stop offset="1" stop-color="#8a8a8a"/>
      </linearGradient>
      <linearGradient id="gGomma" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a4a4a"/><stop offset=".25" stop-color="#1c1c1c"/>
        <stop offset=".7" stop-color="#050505"/><stop offset="1" stop-color="#2c2c2c"/>
      </linearGradient>
      <linearGradient id="gOro" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#b8902a"/><stop offset=".5" stop-color="#f3d77a"/><stop offset="1" stop-color="#b8902a"/>
      </linearGradient>
      <radialGradient id="gVetro" cx=".4" cy=".35" r=".7">
        <stop offset="0" stop-color="#4a4a4a"/><stop offset=".6" stop-color="#0d0d0d"/><stop offset="1" stop-color="#000"/>
      </radialGradient>
      <radialGradient id="gBobina" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#2a0a10"/><stop offset=".55" stop-color="#7a0f1f"/>
        <stop offset=".8" stop-color="#5a0a14"/><stop offset="1" stop-color="#1a1a1a"/>
      </radialGradient>
      <pattern id="pZigrino" width="3" height="10" patternUnits="userSpaceOnUse">
        <rect width="3" height="10" fill="#151515"/><rect width="1" height="10" fill="#3a3a3a"/>
      </pattern>
    </defs>`;

  // ---------- Carrello: rullo, manopole, guidacarta, leva di ritorno ----------
  function disegnaCarrello() {
    return `
    <svg viewBox="0 0 440 66" aria-hidden="true">${defs}
      <rect x="36" y="44" width="368" height="12" rx="3" fill="url(#gCorpo)"/>
      <rect x="36" y="44" width="368" height="3" fill="url(#gOro)" opacity=".8"/>
      <!-- rullo di gomma -->
      <rect x="44" y="14" width="352" height="34" rx="17" fill="url(#gGomma)"/>
      <rect x="52" y="18" width="336" height="5" rx="2.5" fill="#fff" opacity=".12"/>
      <!-- manopole zigrinate -->
      <rect x="10" y="10" width="34" height="42" rx="9" fill="url(#pZigrino)"/>
      <rect x="10" y="10" width="34" height="42" rx="9" fill="url(#gLucido)"/>
      <rect x="396" y="10" width="34" height="42" rx="9" fill="url(#pZigrino)"/>
      <rect x="396" y="10" width="34" height="42" rx="9" fill="url(#gLucido)"/>
      <rect x="4" y="25" width="8" height="12" rx="3" fill="url(#gCromo)"/>
      <rect x="428" y="25" width="8" height="12" rx="3" fill="url(#gCromo)"/>
      <!-- guidacarta con i rullini -->
      <rect x="70" y="9" width="300" height="4" rx="2" fill="url(#gCromo)"/>
      <rect x="140" y="6" width="16" height="10" rx="3" fill="#111"/>
      <rect x="284" y="6" width="16" height="10" rx="3" fill="#111"/>
      <!-- leva di ritorno carrello -->
      <path id="leva-ritorno" d="M46 20 C 30 8, 18 -2, 2 -10" stroke="url(#gCromoV)" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="2" cy="-10" r="6" fill="url(#gCromo)"/>
    </svg>`;
  }

  // ---------- Corpo: bobine, nastro, cesto delle aste, tastiera ----------
  function disegnaCorpo() {
    let aste = "", tasti = "";

    // Le aste a raggiera: tutte puntano allo stesso punto di battuta,
    // così quando una si alza scorre lungo il proprio raggio senza incrociare le altre
    const pivot = [];
    for (let k = 0; k < N_ASTE; k++) {
      const a = (Math.PI * (k + 0.5)) / N_ASTE; // da 0° a 180°, verso il basso
      const x1 = COLPO.x + Math.cos(a) * CESTO.r;
      const y1 = COLPO.y + Math.sin(a) * CESTO.r;
      const x2 = COLPO.x + Math.cos(a) * CESTO.punta;
      const y2 = COLPO.y + Math.sin(a) * CESTO.punta;
      pivot.push({ base: [x1, y1], punta: [x2, y2] });
      aste += `<line class="asta" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="url(#gCromoV)" stroke-width="2.2" stroke-linecap="round"/>`;
    }

    // Tastiera: 4 file sfalsate come nelle macchine vere
    RIGHE.forEach((riga, r) => {
      const passo = 31, y = 152 + r * 27;
      const x0 = CENTRO - ((riga.length - 1) * passo) / 2 + (r - 1.5) * 6;
      [...riga].forEach((lettera, i) => {
        const x = x0 + i * passo;
        tasti += `
          <g class="tasto" data-l="${lettera}" transform="translate(${x} ${y})">
            <g class="tasto-in">
              <ellipse cx="0" cy="4" rx="13" ry="7" fill="#000" opacity=".5"/>
              <circle r="13" fill="url(#gCromo)"/>
              <circle r="10.6" fill="url(#gVetro)"/>
              <text y="3.6" text-anchor="middle" font-family="Special Elite, Courier New, monospace" font-size="10.5" fill="#f4efe2">${lettera}</text>
              <ellipse cx="-3" cy="-5" rx="5" ry="2.4" fill="#fff" opacity=".28"/>
            </g>
          </g>`;
      });
    });

    return {
      pivot,
      svg: `
    <svg viewBox="0 0 400 290" aria-hidden="true">${defs}
      <!-- piano superiore -->
      <path d="M22 70 Q22 24 64 20 H336 Q378 24 378 70 V104 H22 Z" fill="url(#gCorpo)"/>
      <!-- bobine del nastro -->
      <g>
        <circle cx="70" cy="54" r="34" fill="url(#gCromo)"/>
        <circle cx="70" cy="54" r="30" fill="#111"/>
        <circle cx="70" cy="54" r="24" fill="url(#gBobina)"/>
        <circle cx="70" cy="54" r="7" fill="url(#gCromo)"/>
        <path d="M70 47 V40 M76 57 L82 61 M64 57 L58 61" stroke="#888" stroke-width="2"/>
        <circle cx="330" cy="54" r="34" fill="url(#gCromo)"/>
        <circle cx="330" cy="54" r="30" fill="#111"/>
        <circle cx="330" cy="54" r="19" fill="url(#gBobina)"/>
        <circle cx="330" cy="54" r="7" fill="url(#gCromo)"/>
        <path d="M330 47 V40 M336 57 L342 61 M324 57 L318 61" stroke="#888" stroke-width="2"/>
      </g>
      <!-- cesto delle aste -->
      <path d="M${COLPO.x - CESTO.r - 7} ${COLPO.y} A ${CESTO.r + 7} ${CESTO.r + 5} 0 0 0 ${COLPO.x + CESTO.r + 7} ${COLPO.y} Z" fill="#060606"/>
      <g id="aste">${aste}</g>
      <!-- nastro rosso che passa davanti al punto di battuta -->
      <path d="M94 34 L186 18 H214 L306 34" stroke="#8b1424" stroke-width="4" fill="none"/>
      <g id="vibratore"><rect x="188" y="12" width="24" height="12" rx="2" fill="url(#gCromo)"/>
        <rect x="194" y="15" width="12" height="6" fill="#8b1424"/></g>
      <!-- frontale inclinato -->
      <path d="M22 104 H378 L394 270 Q394 280 384 280 H16 Q6 280 6 270 Z" fill="url(#gCorpo)"/>
      <path d="M22 104 H378 L394 270 Q394 280 384 280 H16 Q6 280 6 270 Z" fill="url(#gLucido)"/>
      <path d="M30 111 H370 L384 266 H16 Z" fill="none" stroke="url(#gOro)" stroke-width="1.2"/>
      <rect x="22" y="104" width="356" height="5" fill="url(#gCromo)" opacity=".85"/>
      <!-- marchio dorato -->
      <text x="200" y="134" text-anchor="middle" font-family="Great Vibes, cursive" font-size="24" fill="url(#gOro)">Pupa</text>
      <g>${tasti}</g>
      <!-- barra spaziatrice -->
      <g class="barra-spazio"><rect x="104" y="258" width="192" height="10" rx="5" fill="url(#gCromo)"/></g>
      <!-- piedini -->
      <rect x="20" y="279" width="36" height="7" rx="3" fill="#111"/>
      <rect x="344" y="279" width="36" height="7" rx="3" fill="#111"/>
    </svg>`,
    };
  }

  // ---------- Montaggio ----------
  document.getElementById("rullo-svg").innerHTML = disegnaCarrello();
  const corpo = disegnaCorpo();
  document.getElementById("corpo-macchina").innerHTML = corpo.svg;

  const tasti = {};
  document.querySelectorAll("#corpo-macchina .tasto").forEach((t) => (tasti[t.dataset.l] = t));
  const tuttiITasti = Object.values(tasti);
  const spazio = document.querySelector("#corpo-macchina .barra-spazio");
  const asteRiposo = [...document.querySelectorAll("#aste .asta")];
  const vibratore = document.getElementById("vibratore");

  function premi(el) {
    el.classList.add("premuto");
    setTimeout(() => el.classList.remove("premuto"), 90);
  }

  // Un'asta si alza dal cesto e colpisce il foglio.
  // La base dell'asta resta ferma (è il perno); la punta viaggia dalla
  // posizione di riposo fino al punto di battuta e torna indietro.
  // Ogni asta ha la sua animazione, così più lettere veloci non si disturbano.
  const animazioni = new Map();
  function battuta(lettera, durata) {
    const k = lettera.toUpperCase().charCodeAt(0) % N_ASTE;
    const asta = asteRiposo[k];
    const { punta } = corpo.pivot[k];
    cancelAnimationFrame(animazioni.get(k)); // se stava già battendo, riparte
    asta.parentNode.appendChild(asta);       // in primo piano rispetto alle altre aste
    vibratore.classList.add("colpo");
    const inizio = performance.now();

    function passo(ora) {
      const t = Math.min(1, (ora - inizio) / durata);
      // 0 -> 1 -> 0: sale veloce, scende un po' più lenta
      const su = t < 0.4 ? 1 - Math.pow(1 - t / 0.4, 3) : 1 - Math.pow((t - 0.4) / 0.6, 2);
      asta.setAttribute("x2", punta[0] + (COLPO.x - punta[0]) * su);
      asta.setAttribute("y2", punta[1] + (COLPO.y - punta[1]) * su);
      if (t < 1) animazioni.set(k, requestAnimationFrame(passo));
      else { animazioni.delete(k); if (!animazioni.size) vibratore.classList.remove("colpo"); }
    }
    animazioni.set(k, requestAnimationFrame(passo));
  }

  // ---------- Scrittura ----------
  let corsa = 0;       // numero della scrittura in corso (per annullare quelle vecchie)
  let veloce = false;  // diventa true se lei tocca lo schermo
  const attesa = (ms) => new Promise((ok) => setTimeout(ok, ms));

  // Quanti caratteri stanno in una riga del foglio (il font è monospaziato)
  function caratteriPerRiga(elTesto) {
    const prova = document.createElement("span");
    prova.textContent = "M".repeat(20);
    prova.style.visibility = "hidden";
    elTesto.appendChild(prova);
    const larghezzaCarattere = prova.getBoundingClientRect().width / 20;
    prova.remove();
    return Math.max(10, Math.floor(elTesto.clientWidth / larghezzaCarattere));
  }

  async function scrivi(testo, alFine) {
    const mia = ++corsa;
    veloce = false;
    const scena = document.getElementById("scena-macchina");
    const carta = document.getElementById("carta-macchina");
    const elTesto = document.getElementById("carta-testo");
    const carrello = document.getElementById("carrello");
    const sugg = document.getElementById("sugg-macchina");

    carta.classList.remove("esce");
    elTesto.textContent = "";
    sugg.style.visibility = "";
    scena.onclick = () => { veloce = true; sugg.style.visibility = "hidden"; };

    await attesa(300);
    const perRiga = caratteriPerRiga(elTesto);
    // Il carrello parte spostato a destra e avanza verso sinistra
    const corsaCarrello = carrello.clientWidth * 0.1;
    const posizione = (col) => `translateX(${corsaCarrello - (col / perRiga) * 2 * corsaCarrello}px)`;
    carrello.style.transform = posizione(0);
    await attesa(800); // un attimo per guardare la macchina
    let colonna = 0;

    function aCapo() {
      carrello.classList.add("ritorno");
      carrello.style.transform = posizione(0);
      setTimeout(() => carrello.classList.remove("ritorno"), 520);
    }

    for (let i = 0; i < testo.length; i++) {
      if (mia !== corsa) return; // è partita un'altra scrittura: questa si ferma
      const c = testo[i];

      // Il campanello suona poco prima della fine della riga, come nelle macchine vere
      if (colonna === perRiga - 6 && !veloce) Suoni.campanello();

      // Fine riga: a capo nel testo o riga piena
      if (c === "\n" || colonna >= perRiga) {
        if (colonna > 0) aCapo();
        colonna = 0;
        if (c === "\n") {
          elTesto.textContent += c;
          await attesa(veloce ? 60 : 450);
          continue;
        }
      }

      elTesto.textContent += c;
      colonna++;
      carrello.style.transform = posizione(colonna);

      if (c === " ") premi(spazio);
      else {
        // Tasto giusto, o uno a caso per lettere accentate e simboli
        premi(tasti[c.toUpperCase()] || tuttiITasti[Math.floor(Math.random() * tuttiITasti.length)]);
        battuta(c, veloce ? 70 : 130);
        if (!veloce || i % 3 === 0) Suoni.tasto();
      }

      // Ritmo umano: un po' casuale, con pause dopo la punteggiatura
      let ms = veloce ? 12 : 50 + Math.random() * 50;
      if (".!?".includes(c)) ms += veloce ? 60 : 320;
      else if (",;:".includes(c)) ms += veloce ? 25 : 140;
      await attesa(ms);
    }

    if (mia !== corsa) return;
    sugg.style.visibility = "hidden";
    await attesa(700);
    Suoni.campanello();
    aCapo();
    await attesa(500);
    // Il foglio si sfila dal rullo
    carta.classList.add("esce");
    await attesa(1200);
    if (mia === corsa) alFine();
  }

  return { scrivi };
})();
