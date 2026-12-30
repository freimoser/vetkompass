/**
 * Erzeugt das Video zur Statistikseite aus src/data/statistiken.ts.
 * Bild für Bild als SVG (sharp), zusammengesetzt mit ffmpeg. Läuft von Hand
 * (`node scripts/gen-video.mjs`), nicht im Build: Der Build-Server hat kein
 * ffmpeg, das Ergebnis liegt deshalb unter public/videos/ im Repository.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { STATISTIKEN, THEMEN, VIDEO } from '../src/data/statistiken.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 25, B = 1920, H = 1080;
const SZENEN = ['ki-nutzung-nordamerika', 'telemedizin-recht-tieraerzte', 'digitaler-kontakt-tierhalter', 'zahlungsbereitschaft-telemedizin']
  .map((id) => {
    const s = STATISTIKEN.find((x) => x.id === id);
    if (!s) throw new Error(`Statistik ${id} fehlt`);
    return s;
  });
const TITEL = 2.5, SZENE = 5;
const QUELLE = {
  'ki-nutzung-nordamerika': 'Digitail und AAHA 2026',
  'telemedizin-recht-tieraerzte': 'Becker et al., Frontiers in Veterinary Science 2023',
  'digitaler-kontakt-tierhalter': 'Karsch et al., Frontiers in Veterinary Science 2026',
  'zahlungsbereitschaft-telemedizin': 'Karsch et al., Frontiers in Veterinary Science 2026',
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const umbruch = (t, n) => t.split(' ').reduce((z, w) => {
  if ((`${z.at(-1)} ${w}`).trim().length > n) z.push(w); else z[z.length - 1] = `${z.at(-1)} ${w}`.trim();
  return z;
}, ['']);
const text = (x, y, t, g, farbe = '#0f1419', extra = '') => `<text x="${x}" y="${y}" font-size="${g}" fill="${farbe}" ${extra}>${esc(t)}</text>`;
const sanft = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const rahmen = (inhalt) => `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif"><rect width="${B}" height="${H}" fill="#f7fbfe"/><rect width="${B}" height="14" fill="#176595"/>${inhalt}</svg>`;

function bild(sek) {
  if (sek < TITEL) {
    return rahmen(`${text(140, 430, 'TIERMEDIZIN IN DIGITAL', 36, '#176595', 'font-weight="700" letter-spacing="5"')}${text(140, 560, 'Die digitale Tierarztpraxis', 104, '#0f1419', 'font-weight="700"')}${text(140, 680, 'in Zahlen', 104, '#0f1419', 'font-weight="700"')}`);
  }
  const i = Math.floor((sek - TITEL) / SZENE);
  if (i >= SZENEN.length) {
    return rahmen(`${text(140, 520, 'Alle Zahlen mit Quelle und CSV:', 60, '#333c45')}${text(140, 640, 'tiermedizin-in-digital.org/zahlen', 92, '#176595', 'font-weight="700"')}`);
  }
  const s = SZENEN[i], t = sek - TITEL - i * SZENE;
  let y = 170;
  let svg = '';
  for (const z of umbruch(s.titel, 44)) { svg += text(140, y, z, 72, '#0f1419', 'font-weight="700"'); y += 88; }
  svg += text(140, y - 6, `${s.land}, ${s.zeitraum}`, 38, '#5b6874');
  y += 90;
  const hoehe = Math.min(190, (920 - y) / s.werte.length);
  s.werte.forEach((w, k) => {
    const anteil = sanft((t - 0.3 - k * 0.25) / 1.3);
    const v = w.wert * anteil, yy = y + k * hoehe;
    const zahl = v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    svg += text(140, yy, w.name, 40, '#333c45') + `<rect x="140" y="${yy + 20}" width="1330" height="66" rx="8" fill="#dceffa"/><rect x="140" y="${yy + 20}" width="${Math.max(1, 13.3 * v)}" height="66" rx="8" fill="#176595"/>` + text(1510, yy + 75, `${zahl} %`, 66, '#0f1419', 'font-weight="700"');
  });
  svg += text(140, 1025, `Quelle: ${QUELLE[s.id]} · tiermedizin-in-digital.org`, 30, '#5b6874');
  return rahmen(svg);
}

/**
 * Zeitreihe als wachsende Linie, in beliebigem Format. Monatswerte werden
 * zwischen den Bildern linear verbunden, die Zahl am Kopf ist immer ein echter
 * Monatswert.
 */
function linienBild(s, titel, W, HO, sek, dauer) {
  const { beginn, reihen } = s.linie;
  const n = reihen[0].werte.length, hoch = HO > W;
  const k = hoch ? 1.05 : 1;
  const L = hoch ? 150 : 210, R = W - (hoch ? 300 : 440), O = hoch ? 440 : 330, U = HO - 190;
  const pos = Math.min(1, Math.max(0, (sek - 1) / (dauer - 5))) * (n - 1);
  const m = Math.floor(pos + 1e-9), oben = 900000;
  const x = (i) => L + (i / (n - 1)) * (R - L), y = (v) => U - (v / oben) * (U - O);
  const tausender = (v) => v.toLocaleString('de-DE');
  const monate = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  let g = `<rect width="${W}" height="${HO}" fill="#f7fbfe"/><rect width="${W}" height="14" fill="#176595"/>`;
  let ty = hoch ? 130 : 130;
  for (const z of umbruch(titel, hoch ? 27 : 60)) { g += text(hoch ? 70 : 100, ty, z, hoch ? 66 : 64, '#0f1419', 'font-weight="700"'); ty += 80; }
  const mi = beginn.monat - 1 + m;
  g += text(hoch ? 70 : 100, ty + 6, `${monate[mi % 12]} ${beginn.jahr + Math.floor(mi / 12)}`, 48, '#176595', 'font-weight="700"');
  for (let v = 0; v <= 800000; v += 200000) g += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="#cfe6f5" stroke-width="2"/>` + text(L - 16, y(v) + 10, tausender(v), 28, '#5b6874', 'text-anchor="end"');
  for (let i = 0; i < n; i += 24) g += text(x(i), U + 48, beginn.jahr + i / 12, 30, '#5b6874', 'text-anchor="middle"');
  const kopf = reihen.map((r) => {
    const v = r.werte[m] + ((r.werte[m + 1] ?? r.werte[m]) - r.werte[m]) * (pos - m);
    const p = r.werte.slice(0, m + 1).map((w, i) => `${x(i).toFixed(1)},${y(w).toFixed(1)}`);
    p.push(`${x(pos).toFixed(1)},${y(v).toFixed(1)}`);
    g += `<polyline points="${p.join(' ')}" fill="none" stroke="${r.farbe}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(pos)}" cy="${y(v)}" r="14" fill="${r.farbe}"/>`;
    return { r, y: y(v) };
  }).sort((a, b) => a.y - b.y);
  // Beschriftungen weichen einander aus, wenn sich die Linien kreuzen.
  const luecke = 104 * k, fehlt = luecke - (kopf[1].y - kopf[0].y);
  if (fehlt > 0) { kopf[0].y -= fehlt / 2; kopf[1].y += fehlt / 2; }
  for (const { r, y: yy } of kopf) g += text(x(pos) + 30, yy - 6, r.name, 36, r.farbe, 'font-weight="700"') + text(x(pos) + 30, yy + 42, tausender(r.werte[m]), 48, '#0f1419', 'font-weight="700"');
  g += text(hoch ? 70 : 100, HO - 50, 'Quelle: Identitas AG, Tierstatistik 2026 · tiermedizin-in-digital.org', hoch ? 27 : 30, '#5b6874');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HO}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">${g}</svg>`;
}

/**
 * Balkenszenen nacheinander, in beliebigem Format. Bis zu zwei Werte stehen
 * groß, längere Listen kompakt; im Querformat dann mit dem Namen links.
 */
function balkenSzenen(szenen, W, HO, sek) {
  const hoch = HO > W;
  let i = 0, t = sek;
  while (i < szenen.length - 1 && t >= szenen[i].dauer) t -= szenen[i++].dauer;
  const { id, titel, unter, anzahl, quelle, namen = {} } = szenen[i];
  const s = STATISTIKEN.find((x) => x.id === id);
  const L = hoch ? 70 : 100, werte = s.werte.slice(0, anzahl), skala = s.einheit ? Math.max(...s.werte.map((w) => w.wert)) : (s.skala ?? 100), gross = werte.length <= 4;
  // Nennt die Quelle nur ganze Prozente, zeigt das Video keine Nachkommastelle.
  const stellen = werte.every((w) => Number.isInteger(w.wert)) ? 0 : 1;
  let g = `<rect width="${W}" height="${HO}" fill="#f7fbfe"/><rect width="${W}" height="14" fill="#176595"/>`, y = 125;
  for (const z of umbruch(titel, hoch ? 28 : 60)) { g += text(L, y, z, hoch ? 64 : 62, '#0f1419', 'font-weight="700"'); y += 76; }
  g += text(L, y - 10, unter, hoch ? 34 : 36, '#5b6874');
  y += !gross ? 40 : werte.length > 2 ? 70 : hoch ? 180 : 110;
  const zeile = Math.min(gross ? 220 : 170, (HO - 110 - y) / werte.length), breit = gross || hoch;
  const x0 = breit ? L : 760, voll = W - x0 - (hoch ? 210 : 230);
  const dick = breit ? (gross ? Math.min(90, zeile - 90) : Math.min(52, zeile - 48)) : 44;
  werte.forEach((w, k) => {
    const v = w.wert * sanft((t - 0.4 - k * 0.3) / 1.2), yy = y + k * zeile, by = breit ? yy + 40 : yy + 6;
    g += text(breit ? L : x0 - 24, breit ? yy + 28 : by + dick - 10, namen[w.name] ?? w.name, gross ? (hoch ? 36 : 42) : 34, '#333c45', breit ? '' : 'text-anchor="end"');
    g += `<rect x="${x0}" y="${by}" width="${voll}" height="${dick}" rx="6" fill="#dceffa"/><rect x="${x0}" y="${by}" width="${Math.max(1, (voll * v) / skala)}" height="${dick}" rx="6" fill="#176595"/>`;
    g += text(x0 + voll + 20, by + dick / 2 + (gross ? 17 : 14), s.einheit === 'videosprechstunden' ? `${(v / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mio.` : `${v.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })}${s.einheit ? '' : ' %'}`, gross ? 48 : 40, '#0f1419', 'font-weight="700"');
  });
  g += text(L, HO - 40, `Quelle: ${quelle} · tiermedizin-in-digital.org`, hoch ? 25 : 30, '#5b6874');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HO}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">${g}</svg>`;
}
const BALKENVIDEOS = {
  'tierarztpraxis-stellenanzeigen-zahlen': [
    { id: 'personal-gehalt-stellenseiten', dauer: 7, titel: 'Gehalt auf Stellenseiten', unter: '495 Stellenseiten, Deutschland, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'personal-inhalt-stellenseiten', dauer: 7, titel: 'Was auf den Stellenseiten steht', unter: '495 Stellenseiten, Deutschland, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'personal-gehalt-reaktion', dauer: 7, titel: 'Stellenanzeigen ohne Gehalt', unter: '524 Tierärzte, 622 Fachkräfte, Großbritannien, 2019', quelle: 'VetSurgeon.org und VetNurse.co.uk' },
    { id: 'personal-besetzungswege', dauer: 7, titel: 'Was bei Neueinstellungen entscheidet', unter: 'Betriebe aller Branchen, Deutschland, 2025', quelle: 'IAB-Stellenerhebung' },
  ],
  'tierarztpraxis-preise-online-zahlen': [
    { id: 'preise-praxis-startseiten', dauer: 8, titel: 'Preise auf Praxis-Websites', unter: '2.062 Websites, Deutschland, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'preise-seiten-inhalt', dauer: 6, titel: 'Was auf den Preisseiten steht', unter: '215 Preisseiten, Deutschland, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'preise-gesuchte-leistungen', dauer: 7, titel: 'Nach diesen Preisen fragen Tierhalter', unter: '701 Tierhalter, Großbritannien, 2025', quelle: 'Accent für die Wettbewerbsbehörde CMA' },
    { id: 'preise-wege-tierhalter', dauer: 7, titel: 'Wo Tierhalter Preise finden', unter: '267 Tierhalter, Großbritannien, 2025', quelle: 'Accent für die Wettbewerbsbehörde CMA' },
  ],
  'barrierefreie-praxis-website-zahlen': [
    { id: 'barrieren-praxis-startseiten', dauer: 8, titel: 'Barrieren auf Praxis-Websites', unter: '2.062 Startseiten, Deutschland, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'barrieren-startseiten-weltweit', dauer: 8, titel: 'Häufigste Barrieren weltweit', unter: 'Eine Million Startseiten, Februar 2026', quelle: 'WebAIM Million 2026' },
    { id: 'onlineshops-tastatur-deutschland', dauer: 5, titel: 'Onlineshops, die ohne Maus gehen', unter: 'Meistbesuchte Shops in Deutschland', quelle: 'Aktion Mensch und Google, 2023 bis 2025' },
    { id: 'abbruch-barrieren-alter', dauer: 7, titel: 'Schon einmal wegen Barrieren abgebrochen', unter: '2.500 Befragte, Deutschland, August 2025', quelle: 'Civey im Auftrag von AccessiWay' },
  ],
  'tierarztpraxis-telefon-zahlen': [
    { id: 'anrufgruende-tierarztpraxis-usa', dauer: 8, titel: 'Warum Tierhalter in der Praxis anrufen', unter: 'Anrufe zu den Sprechzeiten, USA, 2026', quelle: 'PupPilot Research, 2026 (CC BY 4.0)' },
    { id: 'anrufe-termin-ergebnis-usa', dauer: 6, titel: 'Was aus 100 Anrufen wird', unter: '568.309 Anrufe bei Tierarztpraxen, USA, 2025', quelle: 'Patient Prism, Veterinary Practice News, 2026' },
    { id: 'telefonnummer-antippen-dach', dauer: 6, titel: 'Telefonnummer zum Antippen', unter: 'Startseiten von Praxis-Websites, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'ki-telefon-arztpraxen', dauer: 8, titel: 'Wofür Arztpraxen KI nutzen', unter: 'Humanmedizin, Deutschland, 2026', quelle: 'KBV, PraxisBarometer Digitalisierung 2026' },
  ],
  'tierarzt-notdienst-zahlen': [
    { id: 'notdienst-dringlichkeit-berlin', dauer: 8, titel: 'Wie dringend Fälle im Notdienst sind', unter: '4.579 Besuche, eine Praxis in Berlin, 2021', quelle: 'Wizenty und Doherr, Veterinary Sciences, 2026' },
    { id: 'notdienst-hunde-katzen', dauer: 7, titel: 'Katzen sind öfter in Lebensgefahr', unter: 'Notdienst einer Praxis in Berlin, 2021', quelle: 'Wizenty und Doherr, Veterinary Sciences, 2026' },
    { id: 'notdienst-hinweis-dach', dauer: 6, titel: 'Praxis-Websites mit Hinweis auf den Notfall', unter: 'Text der Startseite, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'notdienst-anrufe-thueringen', dauer: 7, titel: 'Anrufe beim Tier-Notdienst in Thüringen', unter: 'landesweite Nummer, seit Juli 2021 in allen Kreisen', quelle: 'Thüringer Landtag, 2022 und 2024' },
  ],
  'tierbedarf-online-kaufen-zahlen': [
    { id: 'einkauf-online-oder-geschaeft', dauer: 6, titel: 'Wo Tierhalter in Deutschland einkaufen', unter: '1.157 Tierhalter, online befragt, 2026', quelle: 'Haustier-Studie 2026/2027, Takefive-Media' },
    { id: 'shop-verweise-dach', dauer: 7, titel: 'Praxis-Websites mit Link zu einem Shop', unter: 'Links auf der Startseite, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'futterkauf-belgien', dauer: 7, titel: 'Wo Tierhalter in Belgien Futter kaufen', unter: 'mindestens einmal im Jahr, April 2026', quelle: 'Bepefa, Haustierumfrage 2026' },
    { id: 'medikamente-kaufort-usa', dauer: 8, titel: 'Wo Tierhalter in den USA Medikamente kaufen', unter: '1.495 Hunde- und Katzenhalter, Oktober 2026', quelle: 'Elanco, November 2026', namen: { 'Onlineshop der Praxis mit Lieferung': 'Onlineshop der Praxis' } },
  ],
  'tierarzt-bezahlen-zahlen': [
    { id: 'zahlungswege-praxen-deutschland', dauer: 7, anzahl: 4, titel: 'Zahlungswege auf Praxis-Websites', unter: '2.062 Websites aus Deutschland, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende', namen: { 'Raten ausdrücklich ausgeschlossen': 'Raten ausgeschlossen' } },
    { id: 'zahlungswege-praxen-dach', dauer: 6, titel: 'Karte oder Bargeld auf der Website genannt', unter: 'Startseite und bis zu drei Unterseiten, 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'bargeld-anteil-deutschland', dauer: 8, titel: 'So oft wird in Deutschland bar gezahlt', unter: 'Anteil an allen Zahlungen im Alltag', quelle: 'Deutsche Bundesbank, Juli 2026' },
    { id: 'zahlungsmittel-100-bis-500-euro', dauer: 7, titel: 'Womit Kunden 100 bis 500 Euro zahlen', unter: 'Geschäfte und Tankstellen, Deutschland 2025', quelle: 'Deutsche Bundesbank, Juli 2026', namen: { 'Lastschrift oder Überweisung': 'Lastschrift, Überweisung' } },
  ],
  'tierhalter-ki-zahlen': [
    { id: 'ki-nutzung-tierhalter-dach', dauer: 6, titel: 'Schon eine KI zum eigenen Tier befragt', unter: '1.824 Kunden eines Tracker-Herstellers, 2026', quelle: 'Weenect, September 2026, nicht repräsentativ', namen: { 'Deutschland, Österreich, Schweiz': 'D, A, CH', 'Europa, regelmäßige Nutzung': 'Europa, regelmäßig' } },
    { id: 'ki-themen-tierhalter', dauer: 7, titel: 'Das fragen Tierhalter die KI', unter: 'Europa, 941 Tierhalter, die KI nutzen, 2026', quelle: 'Weenect, September 2026, nicht repräsentativ' },
    { id: 'ki-vertrauen-quellen-tierhalter', dauer: 8, titel: 'Die drei wichtigsten Quellen der KI-Nutzer', unter: 'Europa, 941 Tierhalter, die KI nutzen, 2026', quelle: 'Weenect, September 2026, nicht repräsentativ' },
    { id: 'chatgpt-gegen-tierarzt-blindtest', dauer: 7, titel: 'Blindtest: ChatGPT gegen einen Tierarzt', unter: '201 Personen, zwei Fälle, Richtigkeit nicht geprüft', quelle: 'Universität Edinburgh, Oktober 2026' },
  ],
  'tierarzt-fachwissen-zahlen': [
    { id: 'studien-frei-lesbar', dauer: 8, titel: 'Frei lesbare Fachartikel zur Tiermedizin', unter: 'weltweit, nach Erscheinungsjahr', quelle: 'eigene Abfrage in PubMed, 30.12.2026' },
    { id: 'nachschlagen-pferdepraxis', dauer: 6, titel: 'Wo Pferdetierärzte nachschlagen', unter: 'Antibiotika, Deutschland, 111 Tierärzte, 2023/24', quelle: 'Online-Umfrage zum Off-Label-Use, PMC12956439' },
    { id: 'fachwissen-quellen-niederlande', dauer: 8, titel: 'So bleiben Tierärzte in der Kardiologie aktuell', unter: 'Niederlande und Belgien, 363 Tierärzte, 2021', quelle: 'Universität Utrecht', namen: { 'Außendienst der Pharmafirmen': 'Pharma-Außendienst', 'Anruf oder E-Mail an Spezialisten': 'Spezialisten fragen', 'Leitlinien des Verbands ACVIM': 'Leitlinien (ACVIM)' } },
    { id: 'leitlinie-nutzung-niederlande', dauer: 6, titel: 'Nutzen Tierärzte die Herz-Leitlinie?', unter: 'Niederlande und Belgien, 363 Tierärzte, 2021', quelle: 'Universität Utrecht' },
  ],
  'tierarztpraxis-datenschutz-zahlen': [
    { id: 'google-analytics-praxen-dach', dauer: 6, titel: 'Praxis-Websites mit Google Analytics', unter: 'oder Tag Manager, 2.488 Websites, Dezember 2026', quelle: 'eigene Auszählung, Praxisliste © OpenStreetMap' },
    { id: 'datenschutz-link-praxen-dach', dauer: 6, titel: 'Praxis-Websites mit Link zum Datenschutz', unter: '2.488 Praxis-Websites, Dezember 2026', quelle: 'eigene Auszählung, Praxisliste © OpenStreetMap' },
    { id: 'it-ausfall-arztpraxen', dauer: 8, titel: 'Wenn die IT mehrere Tage ausfällt', unter: 'Deutschland, 200 Arztpraxen, 2018', quelle: 'Forsa im Auftrag des GDV', namen: { 'eher stark': 'eher stark eingeschränkt', 'nicht so stark': 'nicht so stark eingeschränkt', 'nur wenig': 'nur wenig eingeschränkt', 'gar nicht': 'gar nicht eingeschränkt' } },
    { id: 'patientendaten-austausch-arztpraxen', dauer: 8, anzahl: 6, titel: 'So verschicken Arztpraxen Patientendaten', unter: 'Deutschland, 1.591 Arztpraxen, 2023', quelle: 'BSI, Studie SiRiPrax', namen: { 'USB-Stick oder andere Datenträger': 'USB-Stick o. Ä.', 'Portal zum Hoch- und Herunterladen': 'Online-Portal' } },
  ],
  'tierarztpraxis-marketing-zahlen': [
    { id: 'soziale-netzwerke-praxen', dauer: 6, titel: 'Praxen mit Link zu Social Media', unter: '2.488 Praxis-Websites, Dezember 2026', quelle: 'eigene Auszählung, Praxisliste © OpenStreetMap' },
    { id: 'stellenangebote-praxis-websites', dauer: 6, titel: 'Praxen mit Link zu Stellenangeboten', unter: '2.488 Praxis-Websites, Dezember 2026', quelle: 'eigene Auszählung, Praxisliste © OpenStreetMap' },
    { id: 'marketing-wichtigste-wege', dauer: 8, anzahl: 6, titel: 'Das wichtigste Marketing für Praxen', unter: 'Nordamerika, 178 Praxismitarbeiter, 2025', quelle: 'LifeLearn', namen: { 'Suchmaschinenoptimierung': 'Suchmaschinen', 'Beiträge in sozialen Netzwerken': 'Social-Media-Beiträge', 'Anzeigen in sozialen Netzwerken': 'Social-Media-Anzeigen' } },
    { id: 'beschwerden-online-oesterreich', dauer: 7, titel: 'Worüber sich Tierhalter online beschweren', unter: 'Österreich, 64 betroffene Tierärzte, 2020', quelle: 'Veterinary Record Open 2022' },
  ],
  'tieraerzte-fortbildung-zahlen': [
    { id: 'fortbildung-online-oesterreich', dauer: 8, titel: 'So viele Fortbildungen sind online', unter: 'Österreich, 3.293 Kalendereinträge', quelle: 'eigene Auszählung, Österreichische Tierärztekammer' },
    { id: 'fortbildungskalender-2027', dauer: 6, titel: 'Online-Anteil der kommenden Termine', unter: '483 Einträge in drei Kalendern, Dezember 2026', quelle: 'eigene Auszählung', namen: { 'Österreichische Tierärztekammer': 'Tierärztekammer (AT)' } },
    { id: 'fortbildungsstunden-europa', dauer: 8, titel: 'Fortbildungsstunden im Jahr', unter: 'Europa, 8.372 Antworten, Anfang 2026', quelle: 'FVE' },
    { id: 'internet-beruflich-tieraerzte', dauer: 6, titel: 'Tierärzte und das Internet im Beruf', unter: 'Deutschland, 200 Tierärzte, 2019', quelle: 'vetproduction, Bericht bei Health Relations', namen: { 'suchen online nach Krankheitsbildern': 'suchen Krankheitsbilder', 'schätzen den schnellen Zugriff': 'mögen schnellen Zugriff', 'nutzen Online-Fortbildung, mindestens': 'lernen online (über 80)', 'wünschen mehr digitale Informationen': 'wünschen mehr Digitales', 'nutzen regelmäßig Pharma-Websites': 'nutzen Pharma-Websites' } },
  ],
  'tierarzt-online-suche-zahlen': [
    { id: 'erste-anlaufstelle-tierhalter', dauer: 6, titel: 'Wen Tierhalter bei Symptomen zuerst fragen', unter: 'Deutschland, Hunde- und Katzenhalter, 2026', quelle: 'Uelzener Haustier-Studie' },
    { id: 'lokale-suche-wege', dauer: 6, titel: 'Womit Menschen Betriebe in der Nähe suchen', unter: 'Deutschland, alle Branchen, 2026', quelle: 'Yext, Bericht bei t3n' },
    { id: 'ki-statt-suchmaschine', dauer: 7, titel: 'KI-Chat oder Suchmaschine?', unter: 'Deutschland, 1.030 Internetnutzer, 2025', quelle: 'Bitkom' },
    { id: 'praxis-karteneintraege', dauer: 8, titel: 'Was über Praxen in OpenStreetMap steht', unter: 'Deutschland, 5.353 Einträge, Dezember 2026', quelle: 'eigene Auszählung, © OpenStreetMap-Mitwirkende', namen: { 'Angabe für Rollstuhlfahrer': 'Rollstuhl-Angabe' } },
  ],
  'tierarzt-kommunikation-zahlen': [
    { id: 'praxis-anmeldeformulare', dauer: 7, titel: 'Anmeldeformulare auf Praxis-Websites', unter: 'Deutschland, Dezember 2026, mindestens', quelle: 'eigene Auszählung, 2.062 Websites' },
    { id: 'digitale-wuensche-tierhalter', dauer: 8, titel: 'Was Tierhaltern wichtig ist', unter: 'Nordamerika, 1.000 Tierhalter, 2025', quelle: 'PetDesk', namen: { 'Erinnerung an Termin und Impfung': 'Erinnerungen' } },
    { id: 'terminerinnerung-wunsch', dauer: 7, anzahl: 4, titel: 'Wie sie an Termine erinnert werden wollen', unter: 'USA, 1.021 Tierhalter, Oktober 2018', quelle: 'Colorado State University' },
    { id: 'technik-praxen-usa', dauer: 7, titel: 'Welche Software Praxen nutzen', unter: 'USA, 524 Praxen, 2024', quelle: 'Tierärzteverband AVMA' },
  ],
  'smarte-haustiere-zahlen': [
    { id: 'smarte-geraete-nutzung', dauer: 8, titel: 'Welche smarten Geräte Tierhalter nutzen', unter: 'Deutschland, Sommer 2026, Skala bis 50 Prozent', quelle: 'Bitkom, 436 Haustierhalter' },
    { id: 'smarte-geraete-interesse', dauer: 7, titel: 'Was sich Tierhalter vorstellen können', unter: 'Deutschland, Sommer 2026, Skala bis 50 Prozent', quelle: 'Bitkom, 436 Haustierhalter' },
    { id: 'smarte-geraete-meinung', dauer: 7, titel: 'Was Tierhalter über smarte Technik denken', unter: 'Deutschland, Sommer 2026, Zustimmung', quelle: 'Bitkom, 436 Haustierhalter', namen: { 'Pflege automatisieren ist falsch': 'Automatisieren ist falsch', 'Nähe zum Tier geht verloren': 'Nähe geht verloren', 'Tier lässt sich leichter allein lassen': 'leichter allein lassen' } },
    { id: 'wuensche-tiertechnik-uk', dauer: 7, titel: 'Welche Technik sie sich wünschen', unter: 'Großbritannien, 1.000 Techniknutzer, Dezember 2025', quelle: 'Petplan und Censuswide', namen: { 'KI-Auswertung von Verhalten': 'KI-Auswertung' } },
  ],
  'telemedizin-tierarzt-zahlen': [
    { id: 'telemedizin-oesterreich', dauer: 7, titel: 'Wie viele Tierhalter haben Telemedizin genutzt?', unter: 'März 2022, Skala bis 50 Prozent', quelle: 'Springer u. a., Veterinary Record 2024' },
    { id: 'telemedizin-meinung-oesterreich', dauer: 9, titel: 'Was Tierhalter in Österreich über Telemedizin denken', unter: 'Zustimmung, 800 Hunde- und Katzenhalter, 2022', quelle: 'Springer u. a., Veterinary Record 2024', namen: { 'sollte weniger kosten als ein normaler Termin': 'sollte weniger kosten', 'hilft zu entscheiden, ob das Tier in die Praxis muss': 'hilft bei der Einschätzung', 'erspart dem Tier eine stressige Fahrt': 'erspart eine stressige Fahrt', 'Gefahr, dass etwas übersehen wird': 'Risiko, etwas zu übersehen', 'besserer Zugang zu Spezialisten': 'Zugang zu Spezialisten', 'bequemer als der Besuch vor Ort': 'bequemer als vor Ort', 'schwächt die Bindung zur Praxis': 'schwächt die Bindung' } },
    { id: 'telemedizin-ungarn-huerden', dauer: 6, titel: 'Warum Tierärzte keine Telemedizin anbieten', unter: 'Ungarn, 95 Tierärzte ohne Online-Angebot, 2025', quelle: 'Varga u. a., BMC Veterinary Research 2026', namen: { 'Sorge vor Kritik aus dem Beruf': 'Sorge vor Kritik', 'fehlendes Vertrauen der Tierhalter': 'fehlendes Vertrauen' } },
    { id: 'videosprechstunden-arztpraxen', dauer: 7, titel: 'Zum Vergleich: Videosprechstunden beim Arzt', unter: 'Humanmedizin, Deutschland, mit Kassen abgerechnet', quelle: 'Zi-Trendreport 2025' },
  ],
  'ki-tieraerzte-europa-zahlen': [
    { id: 'ki-sprachmodelle-dach', dauer: 7, titel: 'Wie viele Tierärzte nutzen ChatGPT und Co.?', unter: 'Offene Sprachmodelle im Beruf, Anfang 2026', quelle: 'FVE VetSurvey 2026' },
    { id: 'ki-werkzeuge-dach', dauer: 7, titel: 'Welche KI nutzen Tierärzte in Deutschland?', unter: 'Mehrere Antworten möglich, Anfang 2026', quelle: 'FVE VetSurvey 2026', namen: { 'offene Sprachmodelle wie ChatGPT oder Gemini': 'Sprachmodelle wie ChatGPT', 'Auswertung von Sensoren, etwa Halsbänder': 'Sensoren, etwa Halsbänder', 'KI in der Diagnostik, etwa für Röntgenbilder': 'KI in der Diagnostik' } },
    { id: 'ki-sprachmodelle-europa', dauer: 9, anzahl: 10, titel: 'Wo Tierärzte am häufigsten Sprachmodelle nutzen', unter: 'Zehn höchste Werte aus 23 Ländern, Anfang 2026', quelle: 'FVE VetSurvey 2026' },
  ],
  'tierarztpraxis-auswahl-zahlen': [
    { id: 'praxiswahl-gruende', dauer: 9, titel: 'Wonach Tierhalter ihre Praxis auswählen', unter: 'Großbritannien, 2024, mehrere Antworten möglich', quelle: 'Wettbewerbsbehörde CMA, 2025', namen: { 'Eindruck von Praxis, Team oder Website': 'Eindruck von Praxis und Team' } },
    { id: 'praxiswahl-weg', dauer: 7, titel: 'So kamen Tierhalter zu ihrer Praxis', unter: 'Großbritannien und Australien, Oktober 2025', quelle: 'Vetstoria, Pet Parent Report 2026' },
    { id: 'bewertungen-nach-alter', dauer: 6, titel: 'Wer liest vorher Online-Bewertungen?', unter: 'Immer oder meistens, UK und Australien, 2025', quelle: 'Vetstoria, Pet Parent Report 2026' },
    { id: 'website-verlassen', dauer: 7, titel: 'Warum Tierhalter Praxis-Websites verlassen', unter: 'Großbritannien und Australien, Oktober 2025', quelle: 'Vetstoria, Pet Parent Report 2026' },
  ],
  'ki-forschung-tiermedizin-zahlen': [
    { id: 'ki-fachartikel', dauer: 8, titel: 'Fachartikel zu KI in der Tiermedizin', unter: 'Neu in PubMed je Jahr, weltweit, 2026 bis 29.12.', quelle: 'PubMed, eigene Abfrage vom 29.12.2026' },
    { id: 'ki-fachartikel-themen', dauer: 7, titel: 'Worum geht es in den KI-Artikeln?', unter: '323 Fachartikel aus 2026, mehrere Themen möglich', quelle: 'PubMed, eigene Abfrage vom 29.12.2026' },
    { id: 'telemedizin-fachartikel', dauer: 7, titel: 'Fachartikel zu Telemedizin in der Tiermedizin', unter: 'Neu in PubMed je Jahr, weltweit, 2026 bis 29.12.', quelle: 'PubMed, eigene Abfrage vom 29.12.2026' },
  ],
  'praxis-website-technik-zahlen': [
    { id: 'website-systeme', dauer: 8, titel: 'Womit sind Praxis-Websites gebaut?', unter: 'Deutschland, 2.062 Websites, Skala bis 50 Prozent', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'website-technik', dauer: 7, titel: 'Bereit für Handy und Suchmaschine?', unter: 'Deutschland, 2.062 Praxis-Websites, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'website-video-ki', dauer: 7, titel: 'Was Praxen auf der Website anbieten', unter: 'Deutschland, 2.062 Websites, Skala bis 50 Prozent', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
  ],
  'online-termine-tierarzt-dach': [
    { id: 'online-termine-dach', dauer: 7, titel: 'Wer bietet Online-Termine beim Tierarzt an?', unter: 'Anteil der Praxen mit Website, Skala bis 50 Prozent', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'soziale-netzwerke-dach', dauer: 8, titel: 'Facebook und Instagram auf Praxis-Websites', unter: 'Anteil der Praxen mit Website, Skala bis 50 Prozent', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
  ],
  'tierarztpraxen-websites-zahlen': [
    { id: 'praxis-websites-online-termine', dauer: 7, titel: 'Wie viele Tierarztpraxen bieten Online-Termine an?', unter: 'Deutschland, 2.062 Praxis-Websites, Dezember 2026', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'praxis-websites-bundeslaender', dauer: 8, titel: 'Online-Termine beim Tierarzt nach Bundesland', unter: 'Anteil der Praxen mit Website, Skala bis 50 Prozent', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
    { id: 'praxis-websites-kanaele', dauer: 7, titel: 'Welche Kanäle verlinken Tierarztpraxen?', unter: 'Anteil der Praxen mit Website, Skala bis 50 Prozent', quelle: 'Eigene Auszählung, © OpenStreetMap-Mitwirkende' },
  ],
  'tierarzttermine-zahlen': [
    { id: 'testanrufe-tierarztpraxen', dauer: 7, titel: '5.053 Testanrufe bei Tierarztpraxen', unter: 'Sechs US-Bundesstaaten, Februar bis April 2025', quelle: 'Aggarwal u. a., JAVMA 264(1)', namen: { 'keine freien Termine oder keine neuen Kunden': 'keine Plätze für Neukunden' } },
    { id: 'online-buchbar-tierhalter', dauer: 7, titel: 'Welche Termine wollen Tierhalter online buchen?', unter: 'Deutschland, 362 Befragte, 2021', quelle: 'Diez u. a., Acta Veterinaria Eurasia 2023' },
    { id: 'buchungsweg-tierhalter', dauer: 7, titel: 'Wie buchen Tierhalter am liebsten?', unter: 'Großbritannien und Australien, Termine ohne Eile, 2025', quelle: 'Umfrage des Buchungsanbieters Vetstoria, 2026' },
  ],
  'praxissoftware-zahlen': [
    { id: 'marktanteile-praxissoftware', dauer: 9, anzahl: 10, titel: 'Praxissoftware in Nordamerika: Anteil der Tierarztpraxen', unter: 'USA und Kanada, Januar bis März 2026', quelle: 'VetSoftwareHub, PIMS Share Report 2026' },
    { id: 'cloud-oder-server', dauer: 6, titel: 'Wo läuft die Praxissoftware?', unter: 'USA und Kanada, Januar bis März 2026', quelle: 'VetSoftwareHub, PIMS Share Report 2026' },
  ],
  'ki-tiermedizin-zahlen': [
    {
      id: 'ki-laendervergleich', dauer: 7, titel: 'Wie viele nutzen KI in der Tiermedizin?', unter: 'Vier Umfragen mit verschiedenen Befragten', quelle: 'BVA, Instinct, Li und Lai, Digitail/AAHA',
      namen: {
        'Großbritannien: Tierärzte, 2025 (BVA)': 'Großbritannien, Tierärzte, 2025',
        'USA: allgemeine Praxen, Ende 2025 (Instinct)': 'USA, allgemeine Praxen, Ende 2025',
        'China: Praxispersonal, Mitte 2025 (Li und Lai)': 'China, Praxispersonal, Mitte 2025',
        'USA und Kanada: Praxisteams, Mitte 2026 (Digitail und AAHA)': 'USA und Kanada, Praxisteams, Mitte 2026',
      },
    },
    { id: 'ki-anwendungen-usa', dauer: 7, titel: 'Wofür nutzen Praxen in den USA KI?', unter: 'Praxen mit KI, Ende 2025', quelle: 'Instinct Science 2026' },
    { id: 'ki-risiken-grossbritannien', dauer: 7, titel: 'Welche Risiken sehen britische Tierärzte bei KI?', unter: 'Großbritannien, 2025', quelle: 'British Veterinary Association 2025' },
  ],
};

async function schreibe(datei, W, HO, sekunden, zeichne) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${HO}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(ROOT, 'public', datei)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fertig = new Promise((ok, nein) => ff.on('close', (c) => (c ? nein(new Error(`ffmpeg ${c}`)) : ok())));
  let letztes, puffer;
  for (let i = 0; i < sekunden * FPS; i++) {
    const svg = zeichne(i / FPS);
    if (svg !== letztes) { puffer = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer(); letztes = svg; }
    if (!ff.stdin.write(puffer)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fertig;
  console.log(`${datei}: ${sekunden} s`);
}
const poster = (svg, datei) => sharp(Buffer.from(svg)).png({ palette: true }).toFile(join(ROOT, 'public', datei));

/* Aufruf mit Namensteil erzeugt nur passende Videos: node scripts/gen-video.mjs registrierte */
const nur = process.argv[2] ?? '';
mkdirSync(join(ROOT, 'public/videos'), { recursive: true });
if (VIDEO.datei.includes(nur)) {
  await schreibe(VIDEO.datei, B, H, VIDEO.sekunden, bild);
  await poster(bild(TITEL + 4), VIDEO.poster);
}
const register = THEMEN.find((t) => t.slug === 'haustierregister-zahlen').video;
if (register.datei.includes(nur)) {
  const s = STATISTIKEN.find((x) => x.id === 'register-schweiz');
  const titel = 'Registrierte Katzen und Hunde in der Schweiz';
  await Promise.all([
    schreibe(register.datei, 1920, 1080, register.sekunden, (t) => linienBild(s, titel, 1920, 1080, t, register.sekunden)),
    schreibe(register.hochformat, 1080, 1350, register.sekunden, (t) => linienBild(s, titel, 1080, 1350, t, register.sekunden)),
  ]);
  await poster(linienBild(s, titel, 1920, 1080, register.sekunden, register.sekunden), register.poster);
}
for (const [slug, szenen] of Object.entries(BALKENVIDEOS)) {
  const { video } = THEMEN.find((t) => t.slug === slug);
  if (!video.datei.includes(nur)) continue;
  await Promise.all([
    schreibe(video.datei, 1920, 1080, video.sekunden, (t) => balkenSzenen(szenen, 1920, 1080, t)),
    schreibe(video.hochformat, 1080, 1350, video.sekunden, (t) => balkenSzenen(szenen, 1080, 1350, t)),
  ]);
  await poster(balkenSzenen(szenen, 1920, 1080, szenen[0].dauer - 0.5), video.poster);
}
