// =============================================================
//  SFIDA 2: MEMORY
//  16 carte coperte (8 coppie di foto). Si girano due carte alla
//  volta: se sono uguali restano scoperte, altrimenti si rigirano.
// =============================================================
const Memory = (function () {
  let primaCarta = null, bloccato = false, trovate = 0, foto, alCompletamento;

  // Mescola un array (algoritmo di Fisher-Yates)
  function mescola(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function avvia(opzioni) {
    foto = opzioni.foto;
    alCompletamento = opzioni.alCompletamento;
    primaCarta = null; bloccato = false; trovate = 0;
    document.getElementById("coppie").textContent = 0;

    const tavolo = document.getElementById("memory");
    tavolo.innerHTML = "";
    // Ogni foto compare due volte; l'indice serve a riconoscere le coppie
    const mazzo = mescola([...foto.keys(), ...foto.keys()]);
    const simboli = ["🎄", "❄", "🎁", "⭐"];
    mazzo.forEach((id, i) => {
      const carta = document.createElement("div");
      carta.className = "carta";
      carta.dataset.id = id;
      carta.innerHTML = `
        <div class="carta-interno">
          <div class="faccia dorso">${simboli[i % simboli.length]}</div>
          <div class="faccia fronte"><img src="${foto[id].src}" alt="" draggable="false"></div>
        </div>`;
      carta.addEventListener("click", () => gira(carta));
      tavolo.appendChild(carta);
    });
  }

  function gira(carta) {
    if (bloccato || carta === primaCarta || carta.classList.contains("trovata")) return;
    carta.classList.add("girata");
    Suoni.nota(660, 0.1, "triangle", 0.1);

    if (!primaCarta) { primaCarta = carta; return; }

    const seconda = carta;
    if (primaCarta.dataset.id === seconda.dataset.id) {
      // Coppia trovata!
      [primaCarta, seconda].forEach((c) => c.classList.add("trovata"));
      trovate++;
      document.getElementById("coppie").textContent = trovate;
      Suoni.riga(1);
      const didascalia = foto[seconda.dataset.id].didascalia;
      if (didascalia) mostraAvviso("avviso-memory", "❤ " + didascalia, 1400);
      primaCarta = null;
      if (trovate === foto.length) {
        setTimeout(() => {
          Suoni.vittoria();
          festa();
          mostraAvviso("avviso-memory", "Tutte trovate! 🎉", 2000);
          setTimeout(alCompletamento, 2200);
        }, 800);
      }
    } else {
      // Sbagliato: dopo un attimo si rigirano
      bloccato = true;
      const prima = primaCarta;
      setTimeout(() => {
        [prima, seconda].forEach((c) => c.classList.add("sbagliata"));
      }, 600);
      setTimeout(() => {
        [prima, seconda].forEach((c) => c.classList.remove("girata", "sbagliata"));
        primaCarta = null;
        bloccato = false;
      }, 1100);
    }
  }

  return { avvia };
})();
