// =============================================================
//  SFIDA 3: LUCINE DELL'ALBERO
//  Le luci si accendono in una sequenza; bisogna ripeterla.
//  A ogni livello la sequenza si allunga di una luce e si svela
//  una parola della frase segreta. Se sbaglia, rivede la stessa
//  sequenza (niente ripartenza da zero).
// =============================================================
const Lucine = (function () {
  let sequenza, posizione, livello, frase, lunghezzaIniziale, alCompletamento;
  let elAlbero, elStato, elBtn, luci;

  const attesa = (ms) => new Promise((ok) => setTimeout(ok, ms));

  function avvia(opzioni) {
    frase = opzioni.frase;
    lunghezzaIniziale = opzioni.lunghezzaIniziale;
    alCompletamento = opzioni.alCompletamento;
    elAlbero = document.getElementById("albero");
    elStato = document.getElementById("stato-lucine");
    elBtn = document.getElementById("btn-lucine");
    luci = [...elAlbero.querySelectorAll(".luce")];

    livello = 0;
    sequenza = [];
    document.getElementById("livelli-tot").textContent = frase.length;
    document.getElementById("livello").textContent = 1;
    elAlbero.classList.add("bloccato");
    elAlbero.classList.remove("vinto");
    elStato.textContent = "Guarda le luci e ripeti la sequenza";
    elBtn.style.display = "";
    elBtn.textContent = "Inizia";
    elBtn.onclick = () => { elBtn.style.display = "none"; prossimoLivello(); };
    disegnaFrase(-1);

    luci.forEach((l, i) => (l.onpointerdown = (e) => { e.preventDefault(); tocca(i); }));
  }

  function disegnaFrase(nuova) {
    document.getElementById("frase").innerHTML = frase
      .map((p, i) => {
        if (i < livello) return `<span class="parola${i === nuova ? " nuova" : ""}">${p}</span>`;
        return `<span class="parola nascosta">${"•".repeat(p.length)}</span>`;
      })
      .join(" ");
  }

  function accendi(i, ms = 380) {
    luci[i].classList.add("accesa");
    Suoni.luce(i);
    setTimeout(() => luci[i].classList.remove("accesa"), ms);
  }

  async function mostraSequenza() {
    elAlbero.classList.add("bloccato");
    elStato.textContent = "Guarda...";
    await attesa(700);
    // Più si va avanti, più la sequenza è veloce
    const pausa = Math.max(300, 650 - livello * 40);
    for (const i of sequenza) {
      accendi(i, pausa * 0.7);
      await attesa(pausa);
    }
    posizione = 0;
    elStato.textContent = "Tocca a te! 👆";
    elAlbero.classList.remove("bloccato");
  }

  function prossimoLivello() {
    // La prima volta crea una sequenza di "lunghezzaIniziale" luci,
    // poi ne aggiunge una a ogni livello
    const daAggiungere = sequenza.length === 0 ? lunghezzaIniziale : 1;
    for (let k = 0; k < daAggiungere; k++) sequenza.push(Math.floor(Math.random() * 4));
    document.getElementById("livello").textContent = livello + 1;
    mostraSequenza();
  }

  function tocca(i) {
    if (elAlbero.classList.contains("bloccato")) return;
    accendi(i, 250);

    if (i !== sequenza[posizione]) {
      Suoni.errore();
      elAlbero.classList.add("bloccato");
      elStato.textContent = "Ops! Riguarda la sequenza 😊";
      setTimeout(mostraSequenza, 900);
      return;
    }

    posizione++;
    if (posizione === sequenza.length) {
      // Livello superato: si svela una parola
      elAlbero.classList.add("bloccato");
      livello++;
      disegnaFrase(livello - 1);
      if (livello === frase.length) {
        elStato.textContent = "";
        elAlbero.classList.add("vinto");
        setTimeout(() => {
          Suoni.vittoria();
          festa();
          luci.forEach((l) => l.classList.add("accesa"));
        }, 400);
        setTimeout(() => {
          luci.forEach((l) => l.classList.remove("accesa"));
          // Lascia il tempo di leggere la frase, poi il bottone
          elBtn.textContent = "Apri la lettera 💌";
          elBtn.style.display = "";
          elBtn.onclick = alCompletamento;
        }, 3000);
      } else {
        elStato.textContent = "Bravissima! ✨";
        setTimeout(prossimoLivello, 900);
      }
    }
  }

  return { avvia };
})();
