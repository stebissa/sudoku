// =============================================================
//  NEVE DI SFONDO
//  Disegna fiocchi su un <canvas> e li fa cadere a ogni frame.
// =============================================================
(function () {
  const canvas = document.getElementById("neve");
  const ctx = canvas.getContext("2d");
  let fiocchi = [];

  function ridimensiona() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Il numero di fiocchi dipende dalla grandezza dello schermo
    const quanti = Math.round((innerWidth * innerHeight) / 9000);
    fiocchi = Array.from({ length: quanti }, nuovoFiocco);
  }

  function nuovoFiocco() {
    return {
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 1 + Math.random() * 2.5,         // raggio
      v: 0.3 + Math.random() * 0.9,       // velocità di caduta
      oscilla: Math.random() * Math.PI * 2, // fase dell'ondeggiamento
    };
  }

  function anima() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (const f of fiocchi) {
      f.y += f.v;
      f.oscilla += 0.01;
      f.x += Math.sin(f.oscilla) * 0.4;
      if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(anima);
  }

  addEventListener("resize", ridimensiona);
  ridimensiona();
  anima();
})();
