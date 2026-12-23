"""
CIFRA FOTO E LETTERA
====================
Prende un file JSON "privato" (foto, didascalie, lettera) e scrive nella
cartella foto/ solo file cifrati: senza la password non si leggono.

Moduli da importare: cryptography (pip install cryptography), Pillow solo
se vuoi ridimensionare prima le foto. Gli altri sono della libreria standard.

Uso:
    python3 strumenti/cifra.py privato.json foto/
La password viene chiesta a terminale (oppure variabile d'ambiente PASSWORD).

Il file privato.json NON va messo nel repository. Formato:
{
  "galleria": [{"file": "percorso/foto.jpg", "didascalia": "..."}],
  "memory":   [{"file": "percorso/foto.jpg", "didascalia": "..."}],
  "lettera": "Cara Pupa, ...",
  "firma": "Il tuo amore"
}

Come funziona:
1. Dalla password e da un "sale" casuale si ricava una chiave a 256 bit con
   PBKDF2 (600.000 ripetizioni di SHA-256): rende lento provare password a caso.
2. Ogni file viene cifrato con AES-GCM, che oltre a nascondere il contenuto
   si accorge se la password è sbagliata o il file è stato alterato.
3. Ogni file cifrato = 12 byte di "iv" casuale + dati cifrati.
4. Il browser rifà gli stessi passaggi con la Web Crypto API (js/cripto.js).
"""
import base64
import getpass
import json
import mimetypes
import os
import re
import sys

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITERAZIONI = 600_000


def normalizza(password: str) -> str:
    """Stessa regola di js/cripto.js: le date valgono in qualsiasi formato
    (12/3/2025, 12-03-25, 12.03.2025 ...), maiuscole e spazi non contano."""
    p = password.strip().lower()
    m = re.fullmatch(r"(\d{1,2})\D+(\d{1,2})\D+(\d{2}|\d{4})", p)
    if m:
        g, mese, anno = (int(x) for x in m.groups())
        if anno < 100:
            anno += 2000
        return f"{g}-{mese}-{anno}"
    p = re.sub(r"\s+", " ", p)
    # Toglie un articolo iniziale: "la risposta" -> "risposta"
    return re.sub(r"^(?:(?:il|lo|la|i|gli|le|un|uno|una) +|(?:l|un)' *)(?=\S)", "", p)


def cifra(aes: AESGCM, dati: bytes) -> bytes:
    iv = os.urandom(12)
    return iv + aes.encrypt(iv, dati, None)


def main():
    privato_path, uscita = sys.argv[1], sys.argv[2]
    base = os.path.dirname(os.path.abspath(privato_path))
    with open(privato_path, encoding="utf-8") as f:
        privato = json.load(f)

    password = os.environ.get("PASSWORD") or getpass.getpass("Password: ")
    sale = os.urandom(16)
    chiave = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sale,
                        iterations=ITERAZIONI).derive(normalizza(password).encode())
    aes = AESGCM(chiave)

    os.makedirs(uscita, exist_ok=True)
    # Toglie i file cifrati di un giro precedente
    for vecchio in os.listdir(uscita):
        if vecchio.endswith(".bin") or vecchio == "info.json":
            os.remove(os.path.join(uscita, vecchio))

    manifesto = {"lettera": privato["lettera"], "firma": privato["firma"]}
    n = 0
    for gruppo in ("galleria", "memory"):
        manifesto[gruppo] = []
        for voce in privato[gruppo]:
            n += 1
            sorgente = os.path.join(base, voce["file"])
            nome = f"{n:02d}.bin"  # nomi anonimi: non rivelano niente
            with open(sorgente, "rb") as f:
                dati = f.read()
            with open(os.path.join(uscita, nome), "wb") as f:
                f.write(cifra(aes, dati))
            manifesto[gruppo].append({
                "file": nome,
                "tipo": mimetypes.guess_type(sorgente)[0] or "image/jpeg",
                "didascalia": voce.get("didascalia", ""),
            })

    with open(os.path.join(uscita, "segreto.bin"), "wb") as f:
        f.write(cifra(aes, json.dumps(manifesto, ensure_ascii=False).encode()))
    with open(os.path.join(uscita, "info.json"), "w") as f:
        json.dump({"sale": base64.b64encode(sale).decode(), "iterazioni": ITERAZIONI}, f)
    print(f"Cifrati {n} file + manifesto in {uscita}")


if __name__ == "__main__":
    main()
