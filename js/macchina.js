// =============================================================
//  MACCHINA DA SCRIVERE
//  Scrive il testo una lettera alla volta sul foglio infilato nel
//  rullo. Per ogni lettera: si abbassa il tasto giusto, la leva
//  colpisce il foglio, il carrello scorre a sinistra. A fine riga
//  suona il campanello e il carrello torna indietro.
// =============================================================
const Macchina = (function () {
  const RIGHE_TASTI = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const elTasti = document.getElementById("tasti");
  const tasti = {};

  // Costruisce la tastiera una volta sola
  RIGHE_TASTI.forEach((riga) => {
    const r = document.createElement("div");
    r.className = "riga-tasti";
    for (const lettera of riga) {
      const t = document.createElement("div");
      t.className = "tasto";
      t.textContent = lettera;
      r.appendChild(t);
      tasti[lettera] = t;
    }
    elTasti.appendChild(r);
  });
  const tuttiITasti = Object.values(tasti);

  let corsa = 0;       // numero della scrittura in corso (per annullare quelle vecchie)
  let veloce = false;  // diventa true se lei tocca lo schermo

  const attesa = (ms) => new Promise((ok) => setTimeout(ok, ms));

  function premi(el) {
    el.classList.add("premuto");
    setTimeout(() => el.classList.remove("premuto"), 90);
  }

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
    const leva = document.getElementById("leva-tasti");
    const spazio = document.querySelector(".barra-spazio");
    const sugg = document.getElementById("sugg-macchina");

    carta.classList.remove("esce");
    elTesto.textContent = "";
    sugg.style.visibility = "";
    carrello.style.transform = "";
    scena.onclick = () => { veloce = true; sugg.style.visibility = "hidden"; };

    await attesa(900); // un attimo per guardare la macchina
    const perRiga = caratteriPerRiga(elTesto);
    const passo = (carrello.clientWidth * 0.18) / perRiga; // spostamento per lettera
    let colonna = 0;

    for (let i = 0; i < testo.length; i++) {
      if (mia !== corsa) return; // è partita un'altra scrittura: questa si ferma
      const c = testo[i];

      // Fine riga: a capo nel testo o riga piena
      if (c === "\n" || colonna >= perRiga) {
        if (colonna > 0) {
          if (!veloce || c === "\n") Suoni.campanello();
          carrello.classList.add("ritorno");
          carrello.style.transform = "translateX(0)";
          setTimeout(() => carrello.classList.remove("ritorno"), 460);
        }
        colonna = 0;
        if (c === "\n") {
          elTesto.textContent += c;
          await attesa(veloce ? 60 : 420);
          continue;
        }
      }

      elTesto.textContent += c;
      colonna++;
      carrello.style.transform = `translateX(${-colonna * passo}px)`;

      // Tasto giusto (o uno a caso per lettere accentate e punteggiatura)
      if (c === " ") premi(spazio);
      else premi(tasti[c.toUpperCase()] || tuttiITasti[Math.floor(Math.random() * tuttiITasti.length)]);
      if (c !== " ") {
        leva.classList.add("colpo");
        setTimeout(() => leva.classList.remove("colpo"), 50);
        if (!veloce || i % 3 === 0) Suoni.tasto();
      }

      // Ritmo umano: un po' casuale, con pause dopo la punteggiatura
      let ms = veloce ? 12 : 45 + Math.random() * 45;
      if (".!?".includes(c)) ms += veloce ? 60 : 320;
      else if (",;:".includes(c)) ms += veloce ? 25 : 140;
      await attesa(ms);
    }

    if (mia !== corsa) return;
    sugg.style.visibility = "hidden";
    await attesa(700);
    Suoni.campanello();
    // Il foglio si sfila dal rullo
    carta.classList.add("esce");
    await attesa(1200);
    if (mia === corsa) alFine();
  }

  return { scrivi };
})();
