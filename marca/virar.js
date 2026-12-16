// El gesto tipográfico de la casa: cada letra virada entre 3,4 y 5,2 grados.
// Misma fórmula que ecg-website/lib/tilt.ts. El ángulo sale de la posición,
// nunca al azar, y los espacios no cuentan.
export function tiltDeg(i) {
  const sign = ((i * 37) % 13) - 6 >= 0 ? 1 : -1;
  return sign * (3.4 + (i % 3) * 0.9);
}

export function virar(root = document) {
  for (const el of root.querySelectorAll('.virada')) {
    let i = 0;
    const palabras = el.textContent.split(/(\s+)/);
    el.textContent = '';
    for (const p of palabras) {
      if (/^\s+$/.test(p)) { el.append(p); continue; }
      const w = document.createElement('span');
      w.style.whiteSpace = 'nowrap';
      w.style.display = 'inline';
      for (const ch of p) {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.display = 'inline-block';
        s.style.transform = `rotate(${tiltDeg(i++)}deg)`;
        w.append(s);
      }
      el.append(w);
    }
  }
}
