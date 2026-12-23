// =============================================================
//  DECIFRATURA NEL BROWSER (Web Crypto API, già inclusa nel browser)
//  Rifà al contrario quello che fa strumenti/cifra.py:
//  password -> chiave (PBKDF2) -> AES-GCM -> foto e lettera in chiaro.
// =============================================================
const Cripto = (function () {
  const CARTELLA = "foto/";
  let chiave = null;

  // Stessa regola di cifra.py: le date valgono in qualsiasi formato
  function normalizza(password) {
    const p = password.trim().toLowerCase();
    const m = p.match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{2}|\d{4})$/);
    if (m) {
      let [, g, mese, anno] = m.map(Number);
      if (anno < 100) anno += 2000;
      return `${g}-${mese}-${anno}`;
    }
    const q = p.replace(/\s+/g, " ");
    // Toglie un articolo iniziale: "la risposta" -> "risposta"
    return q.replace(/^(?:(?:il|lo|la|i|gli|le|un|uno|una) +|(?:l|un)' *)(?=\S)/, "");
  }

  const daBase64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function scarica(nome) {
    const r = await fetch(CARTELLA + nome, { cache: "no-cache" });
    if (!r.ok) throw new Error("File mancante: " + nome);
    return new Uint8Array(await r.arrayBuffer());
  }

  // I primi 12 byte sono l'iv, il resto sono i dati cifrati.
  // Se la chiave è sbagliata AES-GCM lancia un errore.
  async function decifra(bytes) {
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, chiave, bytes.slice(12));
  }

  // Prova la password: se è giusta restituisce il manifesto, altrimenti null
  async function sblocca(password) {
    const info = await (await fetch(CARTELLA + "info.json", { cache: "no-cache" })).json();
    const base = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(normalizza(password)), "PBKDF2", false, ["deriveKey"]
    );
    chiave = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: daBase64(info.sale), iterations: info.iterazioni, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
    );
    try {
      const manifesto = JSON.parse(new TextDecoder().decode(await decifra(await scarica("segreto.bin"))));
      // Decifra tutte le foto e le trasforma in indirizzi "blob:" usabili da <img>
      const prepara = (lista) =>
        Promise.all(lista.map(async (v) => {
          const dati = await decifra(await scarica(v.file));
          return { src: URL.createObjectURL(new Blob([dati], { type: v.tipo })), didascalia: v.didascalia };
        }));
      manifesto.galleria = await prepara(manifesto.galleria);
      manifesto.memory = await prepara(manifesto.memory);
      return manifesto;
    } catch (e) {
      if (e.name === "OperationError") return null; // password sbagliata
      throw e;
    }
  }

  return { sblocca };
})();
