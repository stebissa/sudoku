// =============================================================
//  CONFIGURAZIONE DEL BIGLIETTO
//  Qui cambi testi, foto e difficoltà senza toccare il resto.
// =============================================================
const CONFIG = {
  nome: "Pupa",

  // Testo che esce dalla busta
  bigliettoIntro:
    "Ho preparato per te qualche piccola sfida.\n" +
    "Ogni volta che ne superi una, sblocchi un pezzo del tuo regalo.\n" +
    "Pronta?",

  // ---------- PASSWORD ----------
  // Foto, didascalie e lettera sono cifrate in foto/ (vedi strumenti/cifra.py).
  // Qui solo la domanda che vede lei: la password NON va scritta da nessuna parte.
  domanda: "Per aprire la busta: qual è stato il regalo di Natale dell'anno scorso?",
  suggerimentoPassword: "la risposta...",

  // ---------- SFIDA 1: block puzzle ----------
  puzzle: {
    punteggioObiettivo: 300,
  },

  // ---------- SFIDA 3: lucine dell'albero ----------
  // Ogni livello superato svela una parola della frase.
  // Il numero di livelli è uguale al numero di parole.
  lucine: {
    frase: ["Sei", "il", "regalo", "più", "bello", "della", "mia", "vita"],
    lunghezzaIniziale: 2, // quante luci nella prima sequenza
  },

  // Musica di sottofondo per la lettera (lascia "" per nessuna)
  musica: "",
};
