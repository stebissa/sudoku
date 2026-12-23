// =============================================================
//  SUONI
//  Genera piccoli suoni con la Web Audio API, senza file audio.
//  Un "oscillatore" produce un'onda a una certa frequenza (nota).
// =============================================================
const Suoni = (function () {
  let ctx = null;

  // Il browser permette l'audio solo dopo un tocco dell'utente:
  // per questo il contesto viene creato al primo utilizzo.
  function contesto() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function nota(freq, durata = 0.25, tipo = "sine", volume = 0.18, ritardo = 0) {
    try {
      const c = contesto();
      const t = c.currentTime + ritardo;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = tipo;
      osc.frequency.value = freq;
      // Attacco veloce e dissolvenza, per un suono tipo campanella
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + durata);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + durata + 0.05);
    } catch (e) { /* audio non disponibile: pazienza */ }
  }

  return {
    nota,
    // Note delle quattro luci: Do, Mi, Sol, Do alto
    luce: (i) => nota([523.25, 659.25, 783.99, 1046.5][i], 0.4, "triangle", 0.22),
    piazza: () => nota(330, 0.08, "square", 0.05),
    riga: (n = 1) => [784, 988, 1175, 1568].slice(0, 2 + n).forEach((f, i) => nota(f, 0.3, "triangle", 0.15, i * 0.07)),
    // Clic secco del tasto: due note brevissime e un po' casuali
    tasto: () => { nota(1800 + Math.random() * 600, 0.03, "square", 0.04); nota(120, 0.05, "square", 0.05); },
    campanello: () => { nota(2093, 0.9, "sine", 0.15); nota(4186, 0.5, "sine", 0.05); },
    errore: () => nota(150, 0.35, "sawtooth", 0.08),
    vittoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, 0.35, "triangle", 0.18, i * 0.13)),
  };
})();
