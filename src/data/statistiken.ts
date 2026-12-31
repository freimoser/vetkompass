/**
 * Statistiken zur Digitalisierung der Tierarztpraxis – Grundlage der Seite
 * /zahlen.html, der CSV-Dateien unter /daten/ und der Zahlenblöcke in den
 * Artikeln (`felder`).
 *
 * Abgrenzung: Mengen im Markt (Tierärzte, Praxen, Haustiere) stehen auf
 * tiermedizin-in-zahlen.org. Hier steht nur, was die Digitalisierung misst.
 *
 * Regeln:
 *  - Jeder Wert wurde in der verlinkten Quelle gelesen (`geprueft`), nicht in
 *    einem Artikel über die Quelle. Ausnahmen stehen in `hinweis`.
 *  - Land, Befragte und Zeitraum stehen bei jeder Statistik. Zahlen aus anderen
 *    Ländern werden nie als deutsche Zahlen ausgegeben.
 *  - Selbst gerechnete Werte sind als solche benannt.
 */
import { HUNDE_CH, KATZEN_CH, REIHE_BEGINN } from './identitasReihen.ts';

export interface StatistikWert {
  name: string;
  wert: number;
}

export interface Quelle {
  titel: string;
  url: string;
  geprueft: string;
}

export interface Statistik {
  id: string;
  gruppe: 'ki' | 'telemedizin' | 'tierhalter' | 'apps' | 'register' | 'software' | 'termine' | 'websites' | 'forschung' | 'fortbildung' | 'marketing' | 'sicherheit' | 'wissen' | 'tierhalter-ki' | 'bezahlen' | 'onlinekauf' | 'notdienst' | 'telefon' | 'barrierefreiheit' | 'preise' | 'personal';
  /** Überschrift als Aussage oder Frage. */
  titel: string;
  /** Die Kernaussage in einem Satz, zitierfähig mit Land und Jahr. */
  kern: string;
  land: string;
  befragte: string;
  zeitraum: string;
  werte: StatistikWert[];
  /** Ohne Angabe Prozent. `mindestens`: Stufen wie „100.000+“ im Play Store. */
  einheit?: 'tiere' | 'mindestens' | 'artikel' | 'videosprechstunden' | 'anrufe' | 'fehler';
  /** Ende der Balkenskala bei Prozentwerten, sonst 100. */
  skala?: number;
  /** Zeitreihe als Liniendiagramm, ein Wert je Monat ab `beginn`. */
  linie?: { beginn: { jahr: number; monat: number }; reihen: { name: string; farbe: string; werte: number[] }[] };
  /** Themenseite, auf der die Statistik ausführlich steht; auf /zahlen steht dann nur der Kernsatz. */
  thema?: string;
  /** Was die Zahl nicht zeigt. */
  hinweis: string;
  quelle: Quelle;
  /** Bei Vergleichen aus mehreren Erhebungen die übrigen Quellen. */
  weitereQuellen?: Quelle[];
  /** Lösungsfelder, in deren Artikel der Kernsatz erscheint. */
  felder: number[];
}

export const GRUPPEN: { id: Statistik['gruppe']; titel: string }[] = [
  { id: 'forschung', titel: 'Forschung zu digitaler Tiermedizin' },
  { id: 'websites', titel: 'Websites von Tierarztpraxen in Deutschland' },
  { id: 'ki', titel: 'Künstliche Intelligenz in Tierarztpraxen' },
  { id: 'software', titel: 'Praxissoftware' },
  { id: 'telemedizin', titel: 'Telemedizin und Videosprechstunde' },
  { id: 'tierhalter', titel: 'Tierhalter und digitale Kontaktwege' },
  { id: 'termine', titel: 'Termine und Online-Buchung' },
  { id: 'apps', titel: 'Apps und smarte Geräte für Tierhalter' },
  { id: 'register', titel: 'Heimtierregister' },
  { id: 'fortbildung', titel: 'Fortbildung und Fachinformation' },
  { id: 'marketing', titel: 'Marketing und soziale Netzwerke' },
  { id: 'sicherheit', titel: 'Datenschutz und IT-Sicherheit' },
  { id: 'wissen', titel: 'Fachwissen und Studien' },
  { id: 'tierhalter-ki', titel: 'Tierhalter und KI' },
  { id: 'bezahlen', titel: 'Bezahlen und Kosten' },
  { id: 'onlinekauf', titel: 'Onlinekauf und Shops' },
  { id: 'notdienst', titel: 'Notdienst und Notfälle' },
  { id: 'telefon', titel: 'Telefon und Erreichbarkeit' },
  { id: 'barrierefreiheit', titel: 'Barrierefreiheit' },
  { id: 'preise', titel: 'Preise im Internet' },
  { id: 'personal', titel: 'Personalsuche im Internet' },
];

const DIGITAIL = {
  titel: 'Digitail und AAHA: The State of AI in Veterinary Medicine 2026',
  url: 'https://digitail.com/blog/the-state-of-ai-in-veterinary-medicine-2026-digitail-and-aaha-study/',
  geprueft: '2026-12-29',
};
const BVA = {
  titel: 'British Veterinary Association: 1 in 5 vets is already using artificial intelligence in daily work, 29.05.2025',
  url: 'https://www.bva.co.uk/news-and-blog/news-article/1-in-5-vets-is-already-using-artificial-intelligence-in-daily-work/',
  geprueft: '2026-12-29',
};
const KI = 'ki-tiermedizin-zahlen';
const PERSONAL = 'tierarztpraxis-stellenanzeigen-zahlen';
const IAB_SUCHWEGE = {
  titel: 'Kubis, IAB-Stellenerhebung 1/2026: Online-Medien sind bei der Personalsuche auf dem Vormarsch, 08.06.2026',
  url: 'https://iab-forum.de/online-medien-sind-bei-der-personalsuche-auf-dem-vormarsch/',
  geprueft: '2026-12-30',
};
const VETSURGEON_GEHALT = {
  titel: 'VetSurgeon.org: Umfrage unter Tierärzten zu Gehaltsangaben in Stellenanzeigen, 22.07.2019',
  url: 'https://www.vetsurgeon.org/b/veterinary-news/posts/52-of-vets-39-very-annoyed-39-by-adverts-which-describe-the-salary-as-39-competitive-39',
  geprueft: '2026-12-30',
};
const VETNURSE_GEHALT = {
  titel: 'VetNurse.co.uk: Umfrage unter Fachkräften zu Gehaltsangaben in Stellenanzeigen, 22.07.2019',
  url: 'https://www.vetnurse.co.uk/b/veterinary-nursing-news/posts/67-of-vet-nurses-39-very-annoyed-39-by-adverts-which-describe-the-salary-as-39-competitive-39',
  geprueft: '2026-12-30',
};
const VETRECRUITER = {
  titel: 'The VET Recruiter: 2026 Workforce Survey, 11.08.2026',
  url: 'https://thevetrecruiter.com/the-vet-recruiters-2026-workforce-survey-reveals-a-satisfied-but-highly-movable-workforce/',
  geprueft: '2026-12-30',
};
const HAGBARD = {
  titel: 'Hagbard: What vet tech jobs really advertise, November 2026',
  url: 'https://www.hagbard.studio/en/insights/vet-technicians',
  geprueft: '2026-12-30',
};
const GOOGLE_JOBS = {
  titel: 'Google Search Central: Strukturierte Daten für Stellenanzeigen (JobPosting)',
  url: 'https://developers.google.com/search/docs/appearance/structured-data/job-posting',
  geprueft: '2026-12-30',
};
const PREISE = 'tierarztpraxis-preise-online-zahlen';
const PREISE_USA = {
  titel: 'Adams u. a.: Lack of online price transparency of small animal veterinary clinics in the United States, Frontiers in Veterinary Science, 2026',
  url: 'https://doi.org/10.3389/fvets.2026.1788878',
  geprueft: '2026-12-30',
};
const CMA_REDE = {
  titel: 'Competition and Markets Authority: Rede des Leiters der Marktuntersuchung, 21.03.2025',
  url: 'https://www.gov.uk/government/speeches/vets-market-investigation-an-update-from-the-inquiry-chair',
  geprueft: '2026-12-30',
};
const CMA_UMFRAGE = {
  titel: 'Accent für die Competition and Markets Authority: Vet Users Survey, Januar 2025 (PDF)',
  url: 'https://assets.publishing.service.gov.uk/media/67a3aae008d82b458c553ce8/Quant_Market_Research_Report___Accent.pdf',
  geprueft: '2026-12-30',
};
const GOT_UMFRAGE = {
  titel: 'ZZA: Umfrage zur neuen GOT, 06.12.2023',
  url: 'https://www.zza-online.de/panorama/umfrage-zur-neuen-got-verstaendnis-ja-aber-preissteigerung-zu-extrem/',
  geprueft: '2026-12-30',
};
const BARRIEREN = 'barrierefreie-praxis-website-zahlen';
const CLIKITI = {
  titel: 'Clikiti: The State of Independent Vet Clinic Websites 2026, 15.10.2026 (CC BY 4.0)',
  url: 'https://clikiti.com/research/vet/2026-q4',
  geprueft: '2026-12-30',
};
const WEBAIM_2026 = {
  titel: 'WebAIM: The WebAIM Million 2026',
  url: 'https://webaim.org/projects/million/',
  geprueft: '2026-12-30',
};
const AKTION_MENSCH = {
  titel: 'Aktion Mensch und Google: Online-Shops im Test, dritter Testbericht, Juni 2025',
  url: 'https://www.aktion-mensch.de/inklusion/studien/studie-barrierefreie-webshops',
  geprueft: '2026-12-30',
};
const AKTION_MENSCH_2024 = {
  titel: 'Google zum zweiten Testbericht 2024',
  url: 'https://blog.google/intl/de-de/unternehmen/inside-google/barrierefreies-internet-standard',
  geprueft: '2026-12-30',
};
const AKTION_MENSCH_2023 = {
  titel: 'Pressemitteilung zum ersten Test 2023, marketing-BÖRSE',
  url: 'https://marketing-boerse.de/news/details/2326-Digitale-Teilhabe-Drei-Viertel-der-groessten-deutschen-Online-Shops-sind-nicht-barrierefrei/191273',
  geprueft: '2026-12-30',
};
const ACCESSIWAY = {
  titel: 'AccessiWay: Digitale Barrierefreiheit in Zahlen, Umfrage von Civey, 06.08.2026',
  url: 'https://www.accessiway.com/de/blog/statistiken-digitale-barrierefreiheit',
  geprueft: '2026-12-30',
};
const DESTATIS_2025 = {
  titel: 'Statistisches Bundesamt: Pressemitteilung Nr. 246 vom 13.07.2026',
  url: 'https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/07/PD26_246_227.html',
  geprueft: '2026-12-30',
};
const TELEFON = 'tierarztpraxis-telefon-zahlen';
const PATIENT_PRISM = {
  titel: 'Nirgudkar (Patient Prism): Clients expect Amazon-level convenience, Veterinary Practice News, 26.11.2026',
  url: 'https://www.veterinarypracticenews.com/clients-expect-amazon-level-convenience/',
  geprueft: '2026-12-30',
};
const GKV_TELEFON = {
  titel: 'GKV-Spitzenverband: Versichertenbefragung 2024, Pressemitteilung vom 03.02.2025',
  url: 'https://www.gkv-spitzenverband.de/presse/2025/news-id-648.html',
  geprueft: '2026-12-30',
};
const KBV_2026 = {
  titel: 'KBV: PraxisBarometer Digitalisierung 2026, Praxisnachricht vom 12.11.2026',
  url: 'https://www.kbv.de/praxis/tools-und-services/praxisnachrichten/2026/11-12/praxisbarometer-2026-kommunikation-im-ambulanten-sektor-laeuft-bereits-ueberwiegend-digital',
  geprueft: '2026-12-30',
};
const VOICEBOT_AT = {
  titel: 'Leadersnet zur Umfrage von TQS Research & Consulting für Tietoevry Austria, 07.05.2025',
  url: 'https://www.leadersnet.at/news/89312,haelfte-der-oesterreicher-lehnt-ki-voicebots-im-kundenservice-ab.html',
  geprueft: '2026-12-30',
};
const NOTDIENST = 'tierarzt-notdienst-zahlen';
const NOTDIENST_BERLIN = {
  titel: 'Wizenty und Doherr: Notdienst einer Kleintierpraxis in Berlin, Veterinary Sciences, September 2026',
  url: 'https://doi.org/10.3390/vetsci13090899',
  geprueft: '2026-12-30',
};
const THUERINGEN_2024 = {
  titel: 'Thüringer Landtag, Drucksache 7/9794 vom 28.03.2024',
  url: 'https://parldok.thueringer-landtag.de/ParlDok/dokument/96741/tieraerztlicher_notdienst_in_thueringen_erneut_nachgefragt.pdf',
  geprueft: '2026-12-30',
};
const THUERINGEN_2022 = {
  titel: 'Thüringer Landtag, Drucksache 7/4731 vom 20.01.2022',
  url: 'https://parldok.thueringer-landtag.de/ParlDok/dokument/84994/tieraerztlicher_notdienst_in_thueringen.pdf',
  geprueft: '2026-12-30',
};
const VETTRIAGE = {
  titel: 'Ireifej u. a.: Videoberatung bei Hunden mit Magen-Darm-Beschwerden, Open Veterinary Journal, 2026',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13314175/',
  geprueft: '2026-12-30',
};
const PUPPILOT = {
  titel: 'PupPilot Research: The Veterinary Phone Line, 28.09.2026 (CC BY 4.0)',
  url: 'https://www.puppilot.co/research/veterinary-phone-line',
  geprueft: '2026-12-30',
};
const GUARDIANVETS = {
  titel: 'GuardianVets: Would They Really Call Back Later?',
  url: 'https://guardianvets.com/blogs-resources/would-they-really-call-back-later',
  geprueft: '2026-12-30',
};
const ONLINEKAUF = 'tierbedarf-online-kaufen-zahlen';
const HAUSTIERSTUDIE_2026 = {
  titel: 'Takefive-Media: Haustier-Studie 2026/2027, Bericht der ZZA vom 03.12.2026',
  url: 'https://www.zza-online.de/panorama/gesundheit-rueckt-in-den-fokus/',
  geprueft: '2026-12-30',
};
const ZZF_MARKT = {
  titel: 'ZZF und IVH: Der deutsche Heimtiermarkt 2025',
  url: 'https://www.zzf.de/marktdaten/der-deutsche-heimtiermarkt',
  geprueft: '2026-12-30',
};
const BUTTERNUT = {
  titel: 'Butternut Box: Umfrage unter Hundehaltern, Bericht der Bild vom 02.02.2025',
  url: 'https://www.bild.de/leben-wissen/hundefutter-qualitaet-vor-preis-fuer-deutsche-hundebesitzer-67936f7a734d730c5155d04c',
  geprueft: '2026-12-30',
};
const BEPEFA = {
  titel: 'Bepefa: Haustierumfrage 2026, Bericht von De Molenaar vom 28.09.2026',
  url: 'https://www.demolenaar.nl/en/pet-food-a/Online-pet-food-purchases-are-growing-in-Belgium/64355/',
  geprueft: '2026-12-30',
};
const ELANCO = {
  titel: 'Elanco: Umfrage zu Ausgaben für die Tiergesundheit, 06.11.2026',
  url: 'https://www.elanco.com/us/newsroom/press-releases/oct-pet-health-spend-research',
  geprueft: '2026-12-30',
};
const WOLTERS = {
  titel: 'Wolters Kluwer: Umfrage zu Tierarzt-Rezepten in Apotheken, 27.08.2026',
  url: 'https://www.wolterskluwer.com/en/expert-insights/consumers-are-open-to-pet-care-at-retail-pharmacies',
  geprueft: '2026-12-30',
};
const BEZAHLEN = 'tierarzt-bezahlen-zahlen';
const BUNDESBANK = {
  titel: 'Deutsche Bundesbank: Zahlungsverhalten in Deutschland 2025, Juli 2026',
  url: 'https://www.bundesbank.de/de/presse/pressemitteilungen/zahlungsverhalten-in-deutschland-2025-964736',
  geprueft: '2026-12-30',
};
const YOUGOV_KOSTEN = {
  titel: 'YouGov: Umfrage zu Tierversicherung und Tierarztkosten, Juli 2026',
  url: 'https://yougov.com/de-de/artikel/55305-die-mehrheit-deutscher-hunde-und-katzenbesitzer-hat-keine-tierversicherung',
  geprueft: '2026-12-30',
};
const GALLUP_TIERAERZTE = {
  titel: 'Gallup und PetSmart Charities: Tierärzte zu abgelehnten Behandlungen, 2025',
  url: 'https://news.gallup.com/poll/700115/veterinarians-say-cost-main-driver-declined-care.aspx',
  geprueft: '2026-12-30',
};
const GALLUP_TIERHALTER = {
  titel: 'Gallup und PetSmart Charities: Tierhalter zu Verzicht und Kosten, 2025',
  url: 'https://news.gallup.com/poll/659057/pet-owners-skipped-declined-veterinary-care.aspx',
  geprueft: '2026-12-30',
};
const HELPMYPET = {
  titel: 'Help My Pet: Zahlungsangebote auf Websites von Tierarztpraxen, 17.11.2026',
  url: 'https://helpmypet.us/research/clinic-payment-websites/',
  geprueft: '2026-12-30',
};
const CMA_ABSCHLUSS = {
  titel: 'Competition and Markets Authority: Abschluss der Marktuntersuchung zu Tierarztpraxen, 24.03.2026',
  url: 'https://www.gov.uk/government/news/cma-concludes-market-investigation-with-major-reforms-to-veterinary-sector',
  geprueft: '2026-12-30',
};
const TIERHALTER_KI = 'tierhalter-ki-zahlen';
const WEENECT = {
  titel: 'Weenect: Umfrage zu KI und Haustieren, September 2026',
  url: 'https://www.weenect.com/de/de/lab/haustier-ki-nutzung/',
  geprueft: '2026-12-30',
};
const WEENECT_PRESSE = {
  titel: 'Weenect: Pressemitteilung zur KI-Umfrage, 19.11.2026',
  url: 'https://www.weenect.com/at/de/presse/pressemeldung-ki-umfrage/',
  geprueft: '2026-12-30',
};
const RSPCA = {
  titel: 'RSPCA: Animal Kindness Index 2026, Umfrage von YouGov',
  url: 'https://www.rspca.org.uk/whatwedo/latest/kindnessindex/2026',
  geprueft: '2026-12-30',
};
const GRIOT = {
  titel: 'Griot, Ward: ChatGPT und Tierarzt im Vergleich, Frontiers in Veterinary Science, 2026',
  url: 'https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2026.1939644/full',
  geprueft: '2026-12-30',
};
const FACHWISSEN = 'tierarzt-fachwissen-zahlen';
const PUBMED_VET = {
  titel: 'PubMed, eigene Abfrage nach dem Schlagwort „veterinary“',
  url: 'https://pubmed.ncbi.nlm.nih.gov/?term=veterinary%5Bsh%5D%20AND%202025%5Bdp%5D',
  geprueft: '2026-12-30',
};
const TARILLION = {
  titel: 'Off-Label-Use von Antibiotika in der Pferdemedizin, deutschlandweite Online-Umfrage',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12956439/',
  geprueft: '2026-12-30',
};
const HAIMERL = {
  titel: 'Haimerl, Arlt, Heuwieser: Entscheidungsfindung in der tierärztlichen Praxis, FU Berlin, 2013',
  url: 'https://pubmed.ncbi.nlm.nih.gov/23958706/',
  geprueft: '2026-12-30',
};
const STAVEREN = {
  titel: 'van Staveren, Muis, Szatmári: Umfrage zu Leitlinien in der Kardiologie, Veterinary Sciences, 2023',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10747438/',
  geprueft: '2026-12-30',
};
const NIELSEN = {
  titel: 'Nielsen u. a.: Survey of the UK veterinary profession 2, Veterinary Record, 2015',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4552931/',
  geprueft: '2026-12-30',
};
const GIROLAMO = {
  titel: 'Di Girolamo u. a.: Dosierungsquellen bei Exoten, JAVMA, 2022',
  url: 'https://pubmed.ncbi.nlm.nih.gov/35201996/',
  geprueft: '2026-12-30',
};
const DATENSCHUTZ = 'tierarztpraxis-datenschutz-zahlen';
const GDV_CYBER = {
  titel: 'GDV: Branchenreport Cyberrisiken bei Ärzten und Apotheken, 2019',
  url: 'https://www.gdv.de/resource/blob/48328/ae262d6702e2d9f5446c780a22450d23/branchenreport-cyberrisiken-bei-aerzten-und-apothekern-data.pdf',
  geprueft: '2026-12-30',
};
const BSI_SIRIPRAX = {
  titel: 'BSI: Evaluierung der IT-Sicherheitsrichtlinie in Arztpraxen (SiRiPrax), 2024',
  url: 'https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Publikationen/Studien/SiRiPrax/SiRiPrax_2024.html',
  geprueft: '2026-12-30',
};
const HABRI_KI = {
  titel: 'HABRI und Chewy Health: The bond factor II, 2026',
  url: 'https://image.chewy.com/catalog/catalog/content/06ad8d3a-3266-71eb-8000-95eb50b70bd8.pdf',
  geprueft: '2026-12-30',
};
const MARKETING = 'tierarztpraxis-marketing-zahlen';
const FACEBOOK_STUDIE = {
  titel: 'Digital opportunities to connect and complain, Veterinary Record Open 9 (2022), e29',
  url: 'https://doi.org/10.1002/vro2.29',
  geprueft: '2026-12-30',
};
const LIFELEARN = {
  titel: 'LifeLearn: State of Veterinary Marketing Report 2025',
  url: 'https://www.lifelearn.com/wp-content/uploads/2025/03/LifeLearn-State-of-Marketing-Report-2025.pdf',
  geprueft: '2026-12-30',
};
const UNGARN_MARKETING = {
  titel: 'Marketing in ungarischen Kleintierpraxen, Magyar Állatorvosok Lapja 147 (2025), Seiten 743 bis 758',
  url: 'https://huveta.hu/items/ff06a7c6-a601-443e-b4c6-52906b3e5805',
  geprueft: '2026-12-30',
};
const UELZENER_POSTEN = {
  titel: 'Uelzener Versicherungen: Haustier-Studie 2026, Pressemitteilung vom Juli 2026',
  url: 'https://www.presseportal.de/pm/174913/6322560',
  geprueft: '2026-12-30',
};
const FORTBILDUNG = 'tieraerzte-fortbildung-zahlen';
const AUSZAEHLUNG_OETK = {
  titel: 'Eigene Auszählung vom 30.12.2026, Veranstaltungskalender der Österreichischen Tierärztekammer',
  url: 'https://www.tieraerztekammer.at/oeffentlicher-bereich/fortbildung/veranstaltungskalender',
  geprueft: '2026-12-30',
};
const KALENDER_GST = {
  titel: 'Veranstaltungskalender der Gesellschaft Schweizer Tierärztinnen und Tierärzte (GST)',
  url: 'https://www.gstsvs.ch/de/veranstaltungskalender',
  geprueft: '2026-12-30',
};
const KALENDER_VETSTAGE = {
  titel: 'Fortbildungskalender von VetStage, Termine für Tierärzte',
  url: 'https://www.vetstage.de/fortbildungen/fortbildungskalender/berufsgruppe/tieraerzte',
  geprueft: '2026-12-30',
};
const VETPRODUCTION = {
  titel: 'Health Relations: Wie digital sind Tierärzte? Bericht vom 09.07.2019 über eine Befragung von vetproduction',
  url: 'https://www.healthrelations.de/allgemein/wie-digital-sind-tieraerzte/',
  geprueft: '2026-12-30',
};
const INFAS_QUO = {
  titel: 'Health Relations: Veterinäre wünschen sich einen starken Außendienst, Bericht vom 09.03.2020 über eine Studie von infas quo',
  url: 'https://www.healthrelations.de/allgemein/veterinaere-wuenschen-sich-einen-starken-aussendienst/',
  geprueft: '2026-12-30',
};
const INFAS_QUO_MAFO = {
  titel: 'marktforschung.de: Zielgruppe Tierärzte, 25.09.2019, mit Angaben zu Befragten und Zeitraum',
  url: 'https://www.marktforschung.de/marktforschung/a/zielgruppe-tieraerzte-kompetenz-zahlt-sich-aus/',
  geprueft: '2026-12-30',
};
const NUTZTIER_AT = {
  titel: 'Umfrage zum Fortbildungsverhalten in der Nutztierpraxis, Der Praktische Tierarzt 101 (2020), Seiten 1228 bis 1235',
  url: 'https://vetline.de/umfrage-zum-fortbildungsverhalten-in-der-nutztierpraxis',
  geprueft: '2026-12-30',
};
const AGILIO = {
  titel: 'Agilio: Umfrage zu Online-Fortbildung in der Tiermedizin, Mitteilung bei VetClick vom 16.05.2024',
  url: 'https://www.vetclick.com/news/survey-highlights-veterinary-professions-preference-for-online-learning-p10740.php',
  geprueft: '2026-12-30',
};
const NOTTINGHAM = {
  titel: 'Huntley und andere: Internationale Umfrage zu evidenzbasierter Tiermedizin, Veterinary Sciences 4 (2017), Artikel 15',
  url: 'https://doi.org/10.3390/vetsci4010015',
  geprueft: '2026-12-30',
};
const SUCHE = 'tierarzt-online-suche-zahlen';
const AUSZAEHLUNG_CRAWLER = {
  titel: 'Eigene Auszählung vom 30.12.2026. Praxisliste: © OpenStreetMap-Mitwirkende (ODbL)',
  url: 'https://www.openstreetmap.org/copyright',
  geprueft: '2026-12-30',
};
const YEXT = {
  titel: 'Yext: Consumer Search Behaviors Report 2026, Bericht bei t3n vom 04.08.2026',
  url: 'https://t3n.de/news/chatgpt-statt-google-so-veraendert-ki-die-suche-nach-restaurants-und-geschaeften-1756169/',
  geprueft: '2026-12-30',
};
const BITKOM_SUCHE = {
  titel: 'Bitkom: Internet-Suche im Wandel, Pressemitteilung vom 20.11.2025',
  url: 'https://www.bitkom.org/Presse/Presseinformation/Internet-Suche-Wandel-Haelfte-nutzt-KI-Chats',
  geprueft: '2026-12-30',
};
const BITKOM_GESUNDHEIT = {
  titel: 'Bitkom: 8 von 10 suchen bei Krankheit oder Beschwerden Rat im Netz, Pressemitteilung vom 18.11.2026',
  url: 'https://www.bitkom.org/Presse/Presseinformation/8-von-10-suchen-Krankheit-Beschwerden-Rat-im-Netz',
  geprueft: '2026-12-30',
};
const BITKOM_BEWERTUNG = {
  titel: 'Bitkom: Mehr als die Hälfte liest Arzt-Bewertungen im Internet, Pressemitteilung vom 06.02.2023',
  url: 'https://www.bitkom.org/Presse/Presseinformation/Haelfte-liest-Arzt-Bewertungen-Internet',
  geprueft: '2026-12-30',
};
const KOMMUNIKATION = 'tierarzt-kommunikation-zahlen';
const AUSZAEHLUNG_FORMULARE = {
  titel: 'Eigene Auszählung vom 29. und 30.12.2026. Praxisliste: © OpenStreetMap-Mitwirkende (ODbL)',
  url: 'https://www.openstreetmap.org/copyright',
  geprueft: '2026-12-30',
};
const PETDESK = {
  titel: 'PetDesk: Closing Gaps In Convenience, Zahlen aus dem Pet Parent Research Report 2025, 18.04.2025',
  url: 'https://petdesk.com/blog/close-gaps-in-convenience-retain-veterinary-clients',
  geprueft: '2026-12-30',
};
const KOGAN = {
  titel: 'Kogan, Schoenfeld, Santi: Medical Updates and Appointment Confirmations. Frontiers in Veterinary Science 6:80, 2019',
  url: 'https://doi.org/10.3389/fvets.2019.00080',
  geprueft: '2026-12-30',
};
const AVMA_BERICHT = {
  titel: 'AVMA: Economic State of the Veterinary Profession 2025, Seite 52 und 53 (PDF)',
  url: 'https://ebusiness.avma.org/files/productdownloads/002_AVMA_SotPReport25_NoPasswordPRO.pdf',
  geprueft: '2026-12-30',
};
const COCHRANE = {
  titel: 'Gurol-Urganci u. a.: Mobile phone messaging reminders for attendance at healthcare appointments. Cochrane, 2013',
  url: 'https://www.cochrane.org/evidence/CD007458_mobile-phone-messaging-reminders-attendance-healthcare-appointments',
  geprueft: '2026-12-30',
};
const SMART = 'smarte-haustiere-zahlen';
const BITKOM = {
  titel: 'Bitkom: Auch Haustierhaltung wird smart, 23.10.2026',
  url: 'https://www.bitkom.org/Presse/Presseinformation/Auch-Haustierhaltung-wird-smart',
  geprueft: '2026-12-30',
};
const INTERZOO = {
  titel: 'Interzoo: Studie zu Konsumverhalten von Heimtierhaltern, 15.01.2025',
  url: 'https://www.interzoo.com/de-de/news/2025/artikel/studie-konsumverhalten-heimtierhaltern',
  geprueft: '2026-12-30',
};
const HAUSTIERSTUDIE = {
  titel: 'Takefive-media: Haustier-Studie 2024/2025, 05.12.2024',
  url: 'https://hunderunden.de/artikel/haustierstudie-2425',
  geprueft: '2026-12-31',
};
const PURINA = {
  titel: 'Purina Pro Plan: The UK Pet Wellness Index, 2026',
  url: 'https://www.purina.co.uk/brands/pro-plan/pet-wellness-index',
  geprueft: '2026-12-30',
};
const PETPLAN = {
  titel: 'Petplan: How UK pet owners are embracing technology, 2026',
  url: 'https://www.petplan.co.uk/pet-insurance/pet-care-and-advice/pet-tech-explored-how-uk-pet-owners-are-embracing-technology.html',
  geprueft: '2026-12-30',
};
const TELEMEDIZIN = 'telemedizin-tierarzt-zahlen';
const SPRINGER = {
  titel: 'Springer, Lund, Corr, Sandøe: Dog and cat owners’ beliefs about veterinary telemedicine. Veterinary Record 194(5), 2024',
  url: 'https://doi.org/10.1002/vetr.3312',
  geprueft: '2026-12-30',
};
const UNGARN = {
  titel: 'Varga, Máté, Ózsvári: Veterinary telemedicine in Hungary. BMC Veterinary Research 2026',
  url: 'https://doi.org/10.1186/s12917-026-06142-y',
  geprueft: '2026-12-30',
};
const ZI = {
  titel: 'Zentralinstitut für die kassenärztliche Versorgung: Zi-Trendreport 2025, Tabelle 24 (PDF)',
  url: 'https://zi.de/fileadmin/Downloads/Service/Publikationen/Zi_TrendReport_2025.pdf',
  geprueft: '2026-12-30',
};
const KI_EUROPA = 'ki-tieraerzte-europa-zahlen';
const FVE = {
  titel: 'Federation of Veterinarians of Europe: Survey of the Veterinary Profession in Europe 2026 (PDF)',
  url: 'https://fve.org/cms/wp-content/uploads/FVE-4th-VetSurvey.pdf',
  geprueft: '2026-12-30',
};
const FVE_BASIS = '11.341 Personen aus 37 Ländern, fast alle Tierärzte, dazu einige Fachangestellte';
const FVE_BEFRAGTE = 'europaweit 9.389 Antworten auf diese Frage, fast alle von Tierärzten, dazu einige Fachangestellte';
const CHINA = {
  titel: 'Li und Lai: The adoption paradox for veterinary professionals in China. Frontiers in Veterinary Science 2026',
  url: 'https://doi.org/10.3389/fvets.2026.1727001',
  geprueft: '2026-12-29',
};
const INSTINCT = {
  titel: 'Instinct Science: The State of General Practice Veterinary Care, 2026 Edition (PDF)',
  url: 'https://instinct.vet/wp-content/uploads/2026/02/Instinct-GP-The-State-of-General-Practice-Veterinary-Care-2026-Edition-2.pdf',
  geprueft: '2026-12-29',
};
const BECKER = {
  titel: 'Becker, Tipold, Ehlers, Kleinsorgen: Veterinarians’ perspective on telemedicine in Germany. Frontiers in Veterinary Science 2023',
  url: 'https://doi.org/10.3389/fvets.2023.1062046',
  geprueft: '2026-12-29',
};
const KARSCH = {
  titel: 'Karsch, Tipold, Kleinsorgen: SWOT analysis on veterinary telemedicine from pet owner and expert perspectives. Frontiers in Veterinary Science 2026',
  url: 'https://doi.org/10.3389/fvets.2026.1731577',
  geprueft: '2026-12-29',
};

const TIERHALTER = '404 Tierhalter, davon 206 auf Papier in vier Kleintierpraxen und 198 online';
const TIERHALTER_ZEIT = 'April 2023 bis April 2024';

const REGISTER = 'haustierregister-zahlen';
const SOFTWARE = 'praxissoftware-zahlen';
const ASIPS = {
  titel: 'Ayers und Wysocki: The PIMS Share Report (Teil VIII), VetSoftwareHub, 13.04.2026',
  url: 'https://www.vetsoftwarehub.com/papers/companion-animal-veterinary-software-ai-paper-part-8.pdf',
  geprueft: '2026-12-29',
};
const UELZENER = {
  titel: 'Uelzener Versicherungen: Haustier-Studie 2026, Pressemitteilung vom 06.10.2026',
  url: 'https://uelzener-versicherungen-presse.keysquare-pr.com/haustier-studie-2026-hunde-und-katzenhalter-vertrauen-der-tierarztpraxis-statt-dr-ki',
  geprueft: '2026-12-29',
};
const AVMA_DVM360 = {
  titel: 'dvm360 über den AVMA-Bericht 2025 zur wirtschaftlichen Lage des Berufsstands, 02.04.2025',
  url: 'https://www.dvm360.com/view/2025-economic-state-of-the-veterinary-profession-trends-and-opportunities-for-your-practice',
  geprueft: '2026-12-29',
};
const TERMINE = 'tierarzttermine-zahlen';
const DIEZ = {
  titel: 'Diez, Renner, Ózsvári: Digitalization in Veterinary Medicine. Acta Veterinaria Eurasia 49(2), 2023 (PDF)',
  url: 'https://actavet.org/index.php/pub/article/download/587/584',
  geprueft: '2026-12-29',
};
const DIEZ_BEFRAGTE = '362 Personen, davon 325 mit eigenem Tier, 43 Prozent aus Bayern';
const VETSTORIA = {
  titel: 'Vetstoria: 2026 Pet Parent Research Report (PDF)',
  url: 'https://petdesk-20193302.hs-sites.com/hubfs/2026%20VS%20Pet%20Parent%20Research%20Report/Vetstoria%202026%20Pet%20Parent%20Research%20Report.pdf',
  geprueft: '2026-12-29',
};
const VETSTORIA_BEFRAGTE = '2.000 Tierhalter, je 1.000 in Großbritannien und Australien';
const PRAXISWAHL = 'tierarztpraxis-auswahl-zahlen';
const CMA = {
  titel: 'Competition and Markets Authority: How people purchase veterinary services, 2025 (PDF)',
  url: 'https://assets.publishing.service.gov.uk/media/67a3e676567402152f553cc3/How_people_purchase_veterinary_services_-_Demand.pdf',
  geprueft: '2026-12-30',
};
const CMA_BEFRAGTE = '2.376 Tierhalter, befragt für die britische Wettbewerbsbehörde CMA';
const WEBSITES = 'tierarztpraxen-websites-zahlen';
/** Eigene Erhebung, Ablauf und Skripte unter scripts/erhebung/. */
const AUSZAEHLUNG = {
  titel: 'Eigene Auszählung vom 29.12.2026. Praxisliste: © OpenStreetMap-Mitwirkende (ODbL)',
  url: 'https://www.openstreetmap.org/copyright',
  geprueft: '2026-12-29',
};
const AUSZAEHLUNG_BASIS = 'keine Befragung, 2.062 Websites von Tierarztpraxen automatisch ausgewertet';
const DACH = 'online-termine-tierarzt-dach';
const DACH_BASIS =
  'keine Befragung, automatisch ausgewertete Praxis-Websites: 2.062 in Deutschland, 272 in Österreich, 154 in der Schweiz';
const TECHNIK = 'praxis-website-technik-zahlen';
const FORSCHUNG = 'ki-forschung-tiermedizin-zahlen';
const PUBMED_BASIS = 'Fachartikel in der Datenbank PubMed mit passenden Begriffen in Titel oder Zusammenfassung';
const PUBMED_KI = {
  titel: 'PubMed, eigene Abfrage „veterinar*“ und KI-Begriffe',
  url: 'https://pubmed.ncbi.nlm.nih.gov/?term=veterinar%2A%5Btiab%5D%20AND%20%28%22artificial%20intelligence%22%5Btiab%5D%20OR%20%22machine%20learning%22%5Btiab%5D%20OR%20%22deep%20learning%22%5Btiab%5D%20OR%20%22large%20language%20model%2A%22%5Btiab%5D%20OR%20chatgpt%5Btiab%5D%29%20AND%202017%3A2026%5Bcrdt%5D',
  geprueft: '2026-12-29',
};
const jeDezember = (reihe: number[]) =>
  reihe.flatMap((wert, i) => (i % 12 === 11 ? [{ name: `Dezember ${REIHE_BEGINN.jahr + Math.floor(i / 12)}`, wert }] : []));

export const STATISTIKEN: Statistik[] = [
  {
    id: 'ki-sprachmodelle-dach',
    gruppe: 'ki',
    thema: KI_EUROPA,
    titel: 'Wie viele Tierärzte in Deutschland, Österreich und der Schweiz nutzen Sprachmodelle wie ChatGPT?',
    kern:
      '40 Prozent der Befragten aus der Tiermedizin in Deutschland nutzen im Beruf offene Sprachmodelle wie ChatGPT oder Gemini. In Österreich sind es 38 Prozent, in der Schweiz 62 Prozent (FVE, Anfang 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: `${FVE_BEFRAGTE}. An der ganzen Umfrage nahmen 1.195 Tierärzte aus Deutschland teil, 653 aus Österreich und 114 aus der Schweiz`,
    zeitraum: 'Dezember 2025 bis März 2026',
    werte: [
      { name: 'Schweiz', wert: 62 },
      { name: 'Europa insgesamt', wert: 45 },
      { name: 'Deutschland', wert: 40 },
      { name: 'Österreich', wert: 38 },
    ],
    hinweis:
      'Die Umfrage ist laut FVE nicht repräsentativ. Wie viele Personen je Land die Frage zu KI beantwortet haben, nennt der Bericht nicht. In der Schweiz sind die Befragten im Schnitt 40 Jahre alt, in Deutschland 47, das kann einen Teil des Abstands erklären.',
    quelle: FVE,
    felder: [4, 11],
  },
  {
    id: 'ki-werkzeuge-dach',
    gruppe: 'ki',
    thema: KI_EUROPA,
    titel: 'Welche KI-Werkzeuge nutzen Tierärzte in Deutschland?',
    kern:
      '9 Prozent der Befragten aus der Tiermedizin in Deutschland nutzen KI-Chatbots und Assistenten, 8 Prozent KI in der Diagnostik und 6 Prozent automatische Diktate (FVE, Anfang 2026).',
    land: 'Deutschland',
    befragte: FVE_BEFRAGTE,
    zeitraum: 'Dezember 2025 bis März 2026',
    werte: [
      { name: 'offene Sprachmodelle wie ChatGPT oder Gemini', wert: 40 },
      { name: 'Auswertung von Sensoren, etwa Halsbänder', wert: 12 },
      { name: 'KI-Chatbots und Assistenten', wert: 9 },
      { name: 'KI in der Diagnostik, etwa für Röntgenbilder', wert: 8 },
      { name: 'automatisches Diktat', wert: 6 },
    ],
    hinweis:
      'Die Umfrage ist laut FVE nicht repräsentativ. Mehrere Antworten waren möglich. Wie viele Befragte in Deutschland gar keine KI nutzen, steht nicht im Bericht, für ganz Europa sind es 44 Prozent.',
    quelle: FVE,
    felder: [4],
  },
  {
    id: 'ki-sprachmodelle-europa',
    gruppe: 'ki',
    thema: KI_EUROPA,
    titel: 'Wie viele Tierärzte in Europa nutzen ChatGPT und andere Sprachmodelle?',
    kern:
      '45 Prozent der Befragten aus der Tiermedizin in Europa nutzen im Beruf offene Sprachmodelle wie ChatGPT oder Gemini. Die Spanne reicht von 28 Prozent in Schweden bis 63 Prozent in Kroatien, Griechenland und Norwegen (FVE, Anfang 2026).',
    land: 'Europa, 23 Länder',
    befragte: FVE_BEFRAGTE,
    zeitraum: 'Dezember 2025 bis März 2026',
    werte: [
      { name: 'Kroatien', wert: 63 },
      { name: 'Griechenland', wert: 63 },
      { name: 'Norwegen', wert: 63 },
      { name: 'Albanien', wert: 62 },
      { name: 'Schweiz', wert: 62 },
      { name: 'Spanien', wert: 55 },
      { name: 'Portugal', wert: 54 },
      { name: 'Belgien', wert: 53 },
      { name: 'Dänemark', wert: 53 },
      { name: 'Finnland', wert: 51 },
      { name: 'Ungarn', wert: 47 },
      { name: 'Nordmazedonien', wert: 47 },
      { name: 'Tschechien', wert: 46 },
      { name: 'Italien', wert: 46 },
      { name: 'Lettland', wert: 45 },
      { name: 'Polen', wert: 44 },
      { name: 'Niederlande', wert: 42 },
      { name: 'Deutschland', wert: 40 },
      { name: 'Österreich', wert: 38 },
      { name: 'Frankreich', wert: 38 },
      { name: 'Großbritannien', wert: 36 },
      { name: 'Irland', wert: 35 },
      { name: 'Schweden', wert: 28 },
    ],
    hinweis:
      'Die Umfrage ist laut FVE nicht repräsentativ. In kleinen Ländern antworteten teils weniger als 100 Personen. Die Tabelle im Bericht nennt außerdem die Slowakei, von dort kamen aber nur 9 Antworten. Diese Zeile haben wir weggelassen.',
    quelle: FVE,
    felder: [],
  },
  {
    id: 'ki-werkzeuge-europa',
    gruppe: 'ki',
    thema: KI_EUROPA,
    titel: 'Welche KI-Werkzeuge nutzen Tierärzte in Europa?',
    kern:
      '44 Prozent der Befragten aus der Tiermedizin in Europa nutzen keine KI-Werkzeuge. Offene Sprachmodelle nutzen 45 Prozent, automatisches Diktat 5 Prozent (FVE, Anfang 2026).',
    land: 'Europa',
    befragte: FVE_BEFRAGTE,
    zeitraum: 'Dezember 2025 bis März 2026',
    werte: [
      { name: 'offene Sprachmodelle wie ChatGPT oder Gemini', wert: 45 },
      { name: 'keine KI-Werkzeuge', wert: 44 },
      { name: 'Auswertung von Sensoren, etwa Halsbänder', wert: 9 },
      { name: 'KI in der Diagnostik, etwa für Röntgenbilder', wert: 7 },
      { name: 'KI-Chatbots und Assistenten', wert: 7 },
      { name: 'automatisches Diktat', wert: 5 },
      { name: 'andere', wert: 2 },
    ],
    hinweis:
      'Die Umfrage ist laut FVE nicht repräsentativ. Mehrere Antworten waren möglich. Die Werte sind nach der Zahl der Tierärzte je Land gewichtet.',
    quelle: FVE,
    felder: [],
  },
  {
    id: 'digitale-faehigkeiten-europa',
    gruppe: 'ki',
    thema: KI_EUROPA,
    titel: 'Was brauchen Tierärzte für die nächsten fünf Jahre?',
    kern:
      '50 Prozent der Befragten aus der Tiermedizin in Europa halten bessere digitale Fähigkeiten für wichtig, um die nächsten fünf Jahre zu meistern. 2023 waren es 47 Prozent (FVE, Anfang 2026).',
    land: 'Europa',
    befragte: FVE_BASIS,
    zeitraum: 'Dezember 2025 bis März 2026',
    werte: [
      { name: 'mehr Spezialisierung', wert: 54 },
      { name: 'bessere digitale Fähigkeiten', wert: 50 },
      { name: 'mehr kaufmännische Schulung', wert: 39 },
      { name: 'bessere Kommunikation', wert: 38 },
      { name: 'mehr Regeln für den Beruf', wert: 30 },
      { name: 'weniger Regeln und Bürokratie', wert: 25 },
    ],
    hinweis:
      'Die Umfrage ist laut FVE nicht repräsentativ. Mehrere Antworten waren möglich. 2023 und 2026 nahmen teils andere Länder teil.',
    quelle: FVE,
    felder: [14],
  },
  {
    id: 'personal-gehalt-stellenseiten',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Wie viele Tierarztpraxen nennen auf ihrer Stellenseite ein Gehalt?',
    kern:
      'Zehn von 495 Stellenseiten deutscher Tierarztpraxen nennen einen Betrag für Gehalt oder Vergütung, das sind 2,0 Prozent. 25,3 Prozent werben ohne Zahl mit fairer, übertariflicher oder attraktiver Bezahlung (Dezember 2026).',
    land: 'Deutschland',
    befragte: 'keine Befragung, 495 Stellenseiten, verlinkt auf den Startseiten von Praxis-Websites',
    zeitraum: '30.12.2026',
    skala: 50,
    werte: [
      { name: 'Bezahlung nur mit Worten beschrieben', wert: 25.3 },
      { name: 'Betrag für Gehalt oder Vergütung', wert: 2 },
      { name: 'Start- oder Wechselprämie mit Betrag', wert: 2 },
    ],
    hinweis:
      'Gelesen ist jeweils nur die eine verlinkte Seite. Beträge auf Unterseiten, in PDF-Dateien oder in Bildern fehlen. Alle Treffer mit Eurobetrag haben wir von Hand geprüft. Mehrere Praxen einer Gruppe werben mit derselben Prämie. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [13],
  },
  {
    id: 'personal-inhalt-stellenseiten',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Was steht auf den Stellenseiten von Tierarztpraxen?',
    kern:
      '10,1 Prozent der Stellenseiten deutscher Tierarztpraxen werben damit, dass Nacht-, Not- oder Wochenenddienste ganz oder teilweise entfallen. 3,4 Prozent bieten eine Vier-Tage-Woche an (Dezember 2026).',
    land: 'Deutschland',
    befragte: 'keine Befragung, 495 Stellenseiten, verlinkt auf den Startseiten von Praxis-Websites',
    zeitraum: '30.12.2026',
    skala: 20,
    werte: [
      { name: 'ohne Nacht-, Not- oder Wochenenddienst', wert: 10.1 },
      { name: 'derzeit keine Stelle frei', wert: 6.7 },
      { name: 'Vier-Tage-Woche', wert: 3.4 },
    ],
    hinweis:
      'Gezählt sind Formulierungen auf der verlinkten Seite, die Treffer haben wir einzeln gelesen. Andere Schreibweisen können fehlen. Die Balken enden bei 20 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [13],
  },
  {
    id: 'personal-bewerbung-stellenseiten',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Wie bewirbt man sich online bei einer Tierarztpraxis?',
    kern:
      'Auf 83,2 Prozent der Stellenseiten deutscher Tierarztpraxen steht eine E-Mail-Adresse. Ein Formular, das Unterlagen annimmt, fanden wir auf 4,4 Prozent der Seiten (Dezember 2026).',
    land: 'Deutschland',
    befragte: 'keine Befragung, 495 Stellenseiten, verlinkt auf den Startseiten von Praxis-Websites',
    zeitraum: '30.12.2026',
    werte: [
      { name: 'E-Mail-Adresse auf der Seite', wert: 83.2 },
      { name: 'Formular mit Datei-Upload', wert: 4.4 },
      { name: 'Stellenangaben für Google ausgezeichnet', wert: 1.6 },
    ],
    hinweis:
      'Die E-Mail-Adresse kann auch die allgemeine Adresse der Praxis im Seitenfuß sein. Formulare, die erst nach einem Klick laden, erkennt die Auszählung nicht. Ausgezeichnet heißt: Im Quelltext stehen Angaben nach dem Muster „JobPosting“.',
    quelle: AUSZAEHLUNG_FORMULARE,
    weitereQuellen: [GOOGLE_JOBS],
    felder: [1, 13],
  },
  {
    id: 'personal-besetzungswege',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Über welchen Weg finden Betriebe in Deutschland neue Mitarbeiter?',
    kern:
      'Bei 20 Prozent der Neueinstellungen in Deutschland war 2025 die eigene Website entscheidend. Persönliche Kontakte gaben bei 27 Prozent den Ausschlag, Jobbörsen im Internet bei 21 Prozent (IAB, alle Branchen).',
    land: 'Deutschland',
    befragte: 'Betriebe aller Branchen, IAB-Stellenerhebung, sozialversicherungspflichtige Neueinstellungen',
    zeitraum: '2025, veröffentlicht am 08.06.2026',
    skala: 50,
    werte: [
      { name: 'eigene Mitarbeiter und persönliche Kontakte', wert: 27 },
      { name: 'Jobbörsen im Internet', wert: 21 },
      { name: 'eigene Website', wert: 20 },
    ],
    hinweis:
      'Die Zahlen gelten für alle Branchen, Tierarztpraxen weist das IAB nicht getrennt aus. Die Jobsuche der Arbeitsagentur ist bei den Jobbörsen nicht mitgezählt. Ausbildungsplätze und Minijobs fehlen. Die Balken enden bei 50 Prozent.',
    quelle: IAB_SUCHWEGE,
    felder: [13],
  },
  {
    id: 'personal-gehalt-reaktion',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Wie reagieren Tierärzte auf Stellenanzeigen ohne Gehalt?',
    kern:
      '21,9 Prozent der befragten britischen Tierärzte beachten Stellenanzeigen ohne Gehaltsangabe nicht, bei den tiermedizinischen Fachkräften sind es 28,8 Prozent. Die meisten lesen Anzeigen mit Gehalt zuerst (2019).',
    land: 'Großbritannien',
    befragte: '524 Tierärzte und 622 tiermedizinische Fachkräfte (veterinary nurses), Umfrage von VetSurgeon.org und VetNurse.co.uk',
    zeitraum: 'veröffentlicht am 22.07.2019',
    werte: [
      { name: 'Fachkräfte: lesen Anzeigen mit Gehalt zuerst', wert: 75.7 },
      { name: 'Tierärzte: lesen Anzeigen mit Gehalt zuerst', wert: 61.5 },
      { name: 'Fachkräfte: ignorieren Anzeigen ohne Gehalt', wert: 28.8 },
      { name: 'Tierärzte: ignorieren Anzeigen ohne Gehalt', wert: 21.9 },
    ],
    hinweis:
      'Beide Portale verkaufen Stellenanzeigen. Teilgenommen haben ihre Nutzer, die Umfrage ist älter und stammt nicht aus Deutschland.',
    quelle: VETSURGEON_GEHALT,
    weitereQuellen: [VETNURSE_GEHALT],
    felder: [13],
  },
  {
    id: 'personal-anzeige-kriterien',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Worauf achten Bewerber in der Tiermedizin bei einer Stellenanzeige?',
    kern:
      '52 Prozent der befragten Beschäftigten aus Tiermedizin und Tiergesundheit in den USA achten bei einer Stellenanzeige auf Gehalt und Gehaltsangabe, 33,2 Prozent auf Arbeitszeit und Flexibilität (August 2026).',
    land: 'USA',
    befragte: 'Beschäftigte aus Tiermedizin und Tiergesundheit, Umfrage der Personalvermittlung The VET Recruiter, Zahl der Teilnehmer nicht genannt',
    zeitraum: 'veröffentlicht am 11.08.2026',
    werte: [
      { name: 'Gehalt und Gehaltsangabe', wert: 52 },
      { name: 'Arbeitszeit und Flexibilität', wert: 33.2 },
      { name: 'Ort', wert: 19.7 },
      { name: 'Zusatzleistungen', wert: 18.5 },
      { name: 'Aufgabe', wert: 17.2 },
      { name: 'Kultur und Team', wert: 16.3 },
    ],
    hinweis:
      'The VET Recruiter vermittelt Personal und nennt auf den Ergebnisseiten nicht, wie viele Menschen geantwortet haben. Auf deutsche Praxen lässt sich das nicht übertragen.',
    quelle: VETRECRUITER,
    felder: [13],
  },
  {
    id: 'personal-suchorte',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Wo suchen Beschäftigte in der Tiermedizin nach Stellen?',
    kern:
      '60,4 Prozent der befragten Beschäftigten aus Tiermedizin und Tiergesundheit in den USA suchen auf Jobbörsen, je 53,4 Prozent in sozialen Medien und über persönliche Kontakte (August 2026).',
    land: 'USA',
    befragte: 'Beschäftigte aus Tiermedizin und Tiergesundheit, Umfrage der Personalvermittlung The VET Recruiter, Zahl der Teilnehmer nicht genannt',
    zeitraum: 'veröffentlicht am 11.08.2026',
    werte: [
      { name: 'Jobbörsen', wert: 60.4 },
      { name: 'soziale Medien', wert: 53.4 },
      { name: 'persönliche Kontakte', wert: 53.4 },
      { name: 'Personalvermittler', wert: 26.8 },
      { name: 'Kongresse', wert: 24.4 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Die Umfrage kommt von einer Personalvermittlung, die an der Stellensuche verdient. Wie viele Menschen geantwortet haben, steht nicht auf den Ergebnisseiten.',
    quelle: VETRECRUITER,
    felder: [13],
  },
  {
    id: 'personal-stellenseiten-usa',
    gruppe: 'personal',
    thema: PERSONAL,
    titel: 'Was steht auf den Stellenseiten von Tierarztpraxen in den USA?',
    kern:
      '69 Prozent der US-Tierarztpraxen, die tiermedizinische Fachkräfte suchen, nennen auf ihrer Stellenseite kein Gehalt. 45 Prozent erwähnen Fortbildung, 28 Prozent flexible Arbeitszeiten (November 2026).',
    land: 'USA',
    befragte: 'keine Befragung, Stellenseiten von 147 Praxen, die tiermedizinische Fachkräfte suchen',
    zeitraum: 'November 2026',
    werte: [
      { name: 'kein Gehalt genannt', wert: 69 },
      { name: 'Krankenversicherung', wert: 59 },
      { name: 'bezahlter Urlaub', wert: 56 },
      { name: 'Altersvorsorge', wert: 53 },
      { name: 'Fortbildung', wert: 45 },
      { name: 'flexible Arbeitszeiten', wert: 28 },
      { name: 'Startprämie', wert: 20 },
    ],
    hinweis:
      'Ausgewertet hat die Seiten Hagbard, ein Anbieter von Vertriebssoftware, der auch bei der Personalsuche berät. Bezahlter Urlaub und Krankenversicherung sind in den USA nicht überall selbstverständlich und stehen deshalb eher in der Anzeige.',
    quelle: HAGBARD,
    felder: [13],
  },
  {
    id: 'preise-praxis-startseiten',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Wie viele Tierarztpraxen nennen Preise auf ihrer Website?',
    kern:
      '12,0 Prozent der Praxis-Websites in Deutschland verlinken auf der Startseite eine Seite zu Preisen oder Gebühren. Preise für eigene Behandlungen fanden wir dort nur bei 14 von 2.062 Websites, das sind 0,7 Prozent (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '30.12.2026',
    skala: 20,
    werte: [
      { name: 'Startseite erwähnt die Gebührenordnung', wert: 13.8 },
      { name: 'Startseite verlinkt Preise oder Gebühren', wert: 12 },
      { name: 'verlinkte Seite nennt eigene Preise', wert: 0.7 },
    ],
    hinweis:
      'Geprüft sind die Startseite und die erste verlinkte Preisseite. Preise, die tiefer auf der Website oder nur in einem Bild stehen, fehlen in der Zählung. Die Balken enden bei 20 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'preise-seiten-inhalt',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Was steht auf den Preisseiten von Tierarztpraxen?',
    kern:
      'Zwei von drei Preisseiten deutscher Praxen nennen keinen einzigen Betrag. 6,5 Prozent zeigen Preise für eigene Behandlungen (eigene Auszählung, Dezember 2026).',
    land: 'Deutschland',
    befragte: 'keine Befragung, 215 Seiten zu Preisen oder Gebühren, verlinkt auf den Startseiten von Praxis-Websites',
    zeitraum: '30.12.2026',
    werte: [
      { name: 'kein Betrag', wert: 66 },
      { name: 'nur Zuschläge, Anfahrt oder Beispiele', wert: 27.4 },
      { name: 'Preise für eigene Behandlungen', wert: 6.5 },
    ],
    hinweis:
      'Nicht dabei sind 26 Links, die nur zum Gesetzestext oder zu Kammer und Verband führen, und sechs nicht abrufbare Seiten. Die Seiten mit Beträgen haben wir von Hand zugeordnet. Etwa jeder zehnte Link führt zur selben Seite einer Praxisgruppe. Unter den 14 Websites mit eigenen Preisen sind sieben, die dort nur Physiotherapie, Ernährungsberatung, Verhaltens- oder Naturheilbehandlungen aufführen. Preise in Bildern erkennt die Auszählung nicht.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'preise-praxis-startseiten-dach',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'In welchem Land verlinken Tierarztpraxen am häufigsten ihre Preise?',
    kern:
      'In der Schweiz verlinken 14,3 Prozent der Praxis-Websites auf der Startseite eine Seite zu Preisen, in Deutschland 12,0 und in Österreich 2,6 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '30.12.2026',
    skala: 20,
    werte: [
      { name: 'Schweiz', wert: 14.3 },
      { name: 'Deutschland', wert: 12 },
      { name: 'Österreich', wert: 2.6 },
    ],
    hinweis:
      'In der Schweiz sind das 22 Websites, in Österreich sieben. Mindestens zehn der 22 Schweizer Seiten nennen Preise für Behandlungen. In Deutschland geht es meist um die Gebührenordnung. Die Balken enden bei 20 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'preise-websites-usa',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Wie viele Tierarztpraxen in den USA zeigen Preise online?',
    kern:
      'Drei von 157 Praxis-Websites in den USA nannten Preise, das sind 1,9 Prozent. Rabatte wie eine günstigere erste Untersuchung bewarben 8,9 Prozent (Frontiers in Veterinary Science, Mai 2026).',
    land: 'USA',
    befragte: 'keine Befragung, 157 Websites von Kleintierpraxen in acht Bundesstaaten',
    zeitraum: 'veröffentlicht im Mai 2026',
    skala: 20,
    werte: [
      { name: 'Rabatte', wert: 8.9 },
      { name: 'Zahlungsmöglichkeiten', wert: 8.3 },
      { name: 'Vorsorgepläne', wert: 4.5 },
      { name: 'Preise', wert: 1.9 },
      { name: 'Hinweis auf Versicherungen', wert: 1.3 },
    ],
    hinweis:
      'Ausgewählt wurden die ersten Treffer bei Google Maps in 40 Postleitzahlgebieten, die Stichprobe ist klein. Die Balken enden bei 20 Prozent.',
    quelle: PREISE_USA,
    felder: [],
  },
  {
    id: 'preise-websites-grossbritannien',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Wie viele britische Praxis-Websites kamen ohne Preise aus?',
    kern:
      '84 Prozent der Praxis-Websites in Großbritannien nannten zu Beginn der Untersuchung der Wettbewerbsbehörde CMA keine Preise. Im März 2026 hatten weiter weniger als 40 Prozent Preise auf der Website.',
    land: 'Großbritannien',
    befragte: 'keine Befragung, Praxis-Websites, geprüft von der Wettbewerbsbehörde CMA',
    zeitraum: 'Beginn der Untersuchung, genannt im März 2025',
    werte: [
      { name: 'keine Preise', wert: 84 },
      { name: 'Preise vorhanden', wert: 16 },
    ],
    hinweis:
      'Den zweiten Balken haben wir als Rest berechnet. Laut CMA waren vorhandene Preise oft schwer zu finden und deckten wenige Leistungen ab.',
    quelle: CMA_REDE,
    weitereQuellen: [CMA_ABSCHLUSS],
    felder: [],
  },
  {
    id: 'preise-gesuchte-leistungen',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Nach welchen Preisen erkundigen sich Tierhalter?',
    kern:
      '72 Prozent der britischen Tierhalter, die sich vor der Wahl einer Praxis nach Preisen erkundigten, fragten nach Impfungen. 63 Prozent wollten den Preis einer normalen Untersuchung wissen (CMA, 2025).',
    land: 'Großbritannien',
    befragte: '701 Tierhalter, die sich vor der Wahl ihrer Praxis über Preise informiert haben, befragt für die Wettbewerbsbehörde CMA',
    zeitraum: 'veröffentlicht im Januar 2025',
    werte: [
      { name: 'Impfungen', wert: 72 },
      { name: 'normale Untersuchung', wert: 63 },
      { name: 'Floh- und Wurmmittel', wert: 49 },
      { name: 'Kastration', wert: 38 },
      { name: 'Notfalltermin', wert: 21 },
      { name: 'Rezept', wert: 21 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. In Deutschland gibt die Gebührenordnung einen Rahmen vor, in Großbritannien setzt jede Praxis ihre Preise frei fest.',
    quelle: CMA_UMFRAGE,
    felder: [],
  },
  {
    id: 'preise-wege-tierhalter',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Wo informieren sich Tierhalter über die Preise einer Praxis?',
    kern:
      '33 Prozent der britischen Tierhalter, die vor der Anmeldung Preise kannten, fanden sie auf der Website der Praxis. 27 Prozent riefen an, 22 Prozent gingen hin (CMA, 2025).',
    land: 'Großbritannien',
    befragte: '267 Tierhalter, die vor der Anmeldung Preise ihrer Praxis kannten, befragt für die Wettbewerbsbehörde CMA',
    zeitraum: 'veröffentlicht im Januar 2025',
    werte: [
      { name: 'Website der Praxis', wert: 33 },
      { name: 'Anruf in der Praxis', wert: 27 },
      { name: 'Besuch in der Praxis', wert: 22 },
      { name: 'Empfehlung', wert: 16 },
    ],
    hinweis:
      'Gefragt wurden hier nur Tierhalter, die den Preis nicht als Grund für ihre Wahl genannt hatten. Wer ihn genannt hatte, rief öfter an (31 Prozent) als auf die Website zu sehen (27 Prozent, 444 Befragte).',
    quelle: CMA_UMFRAGE,
    felder: [],
  },
  {
    id: 'gebuehrenordnung-bekanntheit',
    gruppe: 'preise',
    thema: PREISE,
    titel: 'Wie gut kennen Tierhalter die Gebührenordnung?',
    kern:
      '31 Prozent der befragten Tierhalter in Deutschland wussten nach eigener Angabe genau, welche Gebühren die neue Gebührenordnung enthält. 62 Prozent wussten es grob (Oktober 2023).',
    land: 'Deutschland',
    befragte: '5.095 Tierbesitzer, Umfrage von Horse Future Panel und Takefive-Media',
    zeitraum: 'Oktober 2023',
    werte: [
      { name: 'grob bekannt', wert: 62 },
      { name: 'genau bekannt', wert: 31 },
      { name: 'davon gehört, Inhalt unbekannt', wert: 7 },
    ],
    hinweis:
      'Die Umfrage lief ein Jahr nach Einführung der neuen Gebührenordnung. Die Teilnehmer hielten zusammen 120.000 Tiere, darunter 13.500 Pferde, und stehen nicht für alle Tierhalter.',
    quelle: GOT_UMFRAGE,
    felder: [],
  },
  {
    id: 'barrieren-praxis-startseiten',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Welche Barrieren haben die Websites von Tierarztpraxen?',
    kern:
      '51,5 Prozent der Praxis-Websites in Deutschland haben auf der Startseite mindestens einen Link ohne lesbaren Namen. Bei 17,3 Prozent fehlt mindestens einem Bild die Beschreibung im Quelltext (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'Link ohne Namen', wert: 51.5 },
      { name: 'Bild ohne Alternativtext', wert: 17.3 },
      { name: 'Vergrößern gesperrt', wert: 13.6 },
      { name: 'Sprache nicht angegeben', wert: 7.5 },
      { name: 'Feld ohne Beschriftung', wert: 7.3 },
    ],
    hinweis:
      'Gezählt ist eine Website, sobald ein Fall vorkommt. Geprüft ist nur der Quelltext der Startseite. Kontraste und die Bedienung mit der Tastatur sieht die Auszählung nicht, unsichtbare Elemente zählt sie mit.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'barrieren-praxis-startseiten-dach',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Wie viele Praxis-Websites haben mindestens eine messbare Barriere?',
    kern:
      '62,2 Prozent der Praxis-Websites in Deutschland haben auf der Startseite mindestens eine von vier messbaren Barrieren. In der Schweiz sind es 63,0 und in Österreich 61,0 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'Schweiz', wert: 63 },
      { name: 'Deutschland', wert: 62.2 },
      { name: 'Österreich', wert: 61 },
    ],
    hinweis:
      'Die vier Merkmale: Link ohne Namen, Bild ohne Alternativtext, Eingabefeld ohne Beschriftung, fehlende Sprachangabe. Eine Website ohne Treffer ist damit nicht automatisch barrierefrei. Die Unterschiede zwischen den Ländern sind zu klein für eine Rangfolge.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'barrieren-tierkliniken-usa',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Wie gut lesbar sind die Websites von Tierarztpraxen in den USA?',
    kern:
      'Bei 78 Prozent von 138 Praxis-Websites in den USA hat Text auf der Startseite zu wenig Kontrast. Bei 20 Prozent fehlt Bildern eine Beschreibung (Clikiti, Oktober 2026).',
    land: 'USA',
    befragte: 'keine Befragung, 138 Websites unabhängiger Tierarztpraxen automatisch geprüft',
    zeitraum: 'Oktober 2026',
    werte: [
      { name: 'Text mit zu wenig Kontrast', wert: 78 },
      { name: 'Bild ohne Beschreibung', wert: 20 },
    ],
    hinweis:
      'Die Praxen sind eine Auswahl und keine Zufallsstichprobe. Clikiti verkauft Werkzeuge, mit denen Agenturen neue Websites anbieten.',
    quelle: CLIKITI,
    felder: [],
  },
  {
    id: 'barrieren-startseiten-weltweit',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Welche Barrieren sind auf Websites weltweit am häufigsten?',
    kern:
      '95,9 Prozent von einer Million Startseiten hatten im Februar 2026 mindestens einen automatisch erkennbaren Fehler. Am häufigsten ist Text mit zu wenig Kontrast, mit 83,9 Prozent (WebAIM, 2026).',
    land: 'weltweit',
    befragte: 'keine Befragung, eine Million viel besuchte Startseiten automatisch geprüft',
    zeitraum: 'Februar 2026',
    werte: [
      { name: 'Text mit zu wenig Kontrast', wert: 83.9 },
      { name: 'Bild ohne Alternativtext', wert: 53.1 },
      { name: 'Feld ohne Beschriftung', wert: 51 },
      { name: 'Link ohne Namen', wert: 46.3 },
      { name: 'Knopf ohne Namen', wert: 30.6 },
      { name: 'Sprache nicht angegeben', wert: 13.5 },
    ],
    hinweis:
      'WebAIM prüft die fertig geladene Seite im Browser. Unsere Auszählung liest nur den Quelltext, die Werte lassen sich deshalb nicht direkt vergleichen.',
    quelle: WEBAIM_2026,
    felder: [],
  },
  {
    id: 'fehler-startseite-haustier-websites',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Wie viele Barrieren hat eine Haustier-Website im Schnitt?',
    kern:
      'Auf Startseiten zum Thema Haustier fand WebAIM im Schnitt 61,1 Fehler. Über alle Themen sind es 56,1, auf deutschsprachigen Seiten 46,9 (Februar 2026).',
    land: 'weltweit',
    befragte: 'keine Befragung, eine Million viel besuchte Startseiten, davon 5.161 zum Thema Haustier',
    zeitraum: 'Februar 2026',
    einheit: 'fehler',
    werte: [
      { name: 'Haustiere', wert: 61.1 },
      { name: 'alle Themen', wert: 56.1 },
      { name: 'Gesundheit und Fitness', wert: 54.4 },
      { name: 'deutschsprachige Seiten', wert: 46.9 },
      { name: 'Behörden', wert: 42.4 },
    ],
    hinweis:
      'Gezählt sind automatisch erkannte Fehler je Startseite. Das Thema einer Seite hat eine KI zugeordnet. Zu den Haustier-Seiten können auch Shops und Portale gehören, Praxen sind nicht getrennt ausgewiesen.',
    quelle: WEBAIM_2026,
    felder: [],
  },
  {
    id: 'onlineshops-tastatur-deutschland',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Wie viele Onlineshops lassen sich ohne Maus bedienen?',
    kern:
      '20 von 65 viel besuchten Onlineshops in Deutschland ließen sich 2025 allein mit der Tastatur bedienen, das sind 30,8 Prozent. Im Jahr davor waren es 15 von 71 (Aktion Mensch und Google).',
    land: 'Deutschland',
    befragte: 'keine Befragung, meistbesuchte Onlineshops von Menschen mit Behinderung von Hand getestet: 78 (2023), 71 (2024), 65 (2025)',
    zeitraum: '2023 bis 2025',
    skala: 50,
    werte: [
      { name: '2023', wert: 21.8 },
      { name: '2024', wert: 21.1 },
      { name: '2025', wert: 30.8 },
    ],
    hinweis:
      'Die Prozentwerte haben wir aus den Anzahlen berechnet. Getestet wurde jedes Jahr eine etwas andere Gruppe von Shops, der letzte Test erschien im Juni 2025. Die Balken enden bei 50 Prozent.',
    quelle: AKTION_MENSCH,
    weitereQuellen: [AKTION_MENSCH_2024, AKTION_MENSCH_2023],
    felder: [],
  },
  {
    id: 'abbruch-barrieren-alter',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Wie viele Menschen brechen online ab, weil etwas nicht zugänglich ist?',
    kern:
      '80,7 Prozent von 2.500 Befragten in Deutschland haben schon einmal einen Kauf, eine Buchung oder ein Formular abgebrochen, weil etwas nicht zugänglich war. Bei den 50- bis 64-Jährigen sind es 84,3 Prozent (Civey, 2025).',
    land: 'Deutschland',
    befragte: '2.500 Menschen ab 18 Jahren, online befragt',
    zeitraum: '7. und 8. August 2025',
    werte: [
      { name: '18 bis 29 Jahre', wert: 79.8 },
      { name: '30 bis 39 Jahre', wert: 73.7 },
      { name: '40 bis 49 Jahre', wert: 72.3 },
      { name: '50 bis 64 Jahre', wert: 84.3 },
      { name: 'ab 65 Jahre', wert: 83.1 },
    ],
    hinweis:
      'Als Barriere galten auch schwer lesbare Texte und unklare Inhalte. Auftraggeber ist AccessiWay, ein Anbieter für digitale Barrierefreiheit. Um Tierarztpraxen ging es nicht.',
    quelle: ACCESSIWAY,
    felder: [],
  },
  {
    id: 'schwerbehinderung-alter-deutschland',
    gruppe: 'barrierefreiheit',
    thema: BARRIEREN,
    titel: 'Wie alt sind Menschen mit schwerer Behinderung?',
    kern:
      'Gut 7,8 Millionen Menschen in Deutschland haben eine anerkannte schwere Behinderung, das sind 9,4 Prozent der Bevölkerung. 45 Prozent von ihnen sind 55 bis 74 Jahre alt, 34 Prozent sind älter (Destatis, Ende 2025).',
    land: 'Deutschland',
    befragte: 'keine Befragung, amtliche Statistik der schwerbehinderten Menschen',
    zeitraum: '31.12.2025',
    werte: [
      { name: 'unter 55 Jahre', wert: 21 },
      { name: '55 bis 74 Jahre', wert: 45 },
      { name: 'ab 75 Jahre', wert: 34 },
    ],
    hinweis:
      'Den Wert für unter 55 Jahre haben wir als Rest berechnet. Bei 4 Prozent liegt Blindheit oder eine Sehbehinderung vor. Wie viele der Menschen ein Tier halten, erfasst die Statistik nicht.',
    quelle: DESTATIS_2025,
    felder: [],
  },
  {
    id: 'telefonnummer-antippen-dach',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Auf wie vielen Praxis-Websites lässt sich die Telefonnummer antippen?',
    kern:
      '51,9 Prozent der Praxis-Websites in Deutschland haben auf der Startseite eine Telefonnummer, die man am Handy antippen kann. In Österreich sind es 64,3 und in der Schweiz 72,1 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'Schweiz', wert: 72.1 },
      { name: 'Österreich', wert: 64.3 },
      { name: 'Deutschland', wert: 51.9 },
    ],
    hinweis:
      'Gezählt sind Startseiten mit einem Telefon-Link im Quelltext. Manche Handys machen auch Nummern im normalen Text antippbar, das zählt hier nicht mit. Unterseiten sind nicht berücksichtigt.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'telefonnummer-startseite-deutschland',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Steht die Telefonnummer auf der Startseite der Tierarztpraxis?',
    kern:
      'Bei 93,3 Prozent der Praxis-Websites in Deutschland steht eine Telefonnummer auf der Startseite. Bei 41,4 Prozent steht sie nur als Text da, ohne Link zum Antippen (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'mit Link zum Antippen', wert: 51.9 },
      { name: 'nur als Text', wert: 41.4 },
      { name: 'keine Nummer gefunden', wert: 6.7 },
    ],
    hinweis:
      'Nummern in Bildern erkennt die Auszählung nicht, der Anteil ohne Nummer ist also eher zu hoch. Ob die Nummer zur Praxis oder zu einem Notdienst gehört, haben wir nicht unterschieden.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'anrufgruende-tierarztpraxis-usa',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Warum rufen Tierhalter in der Tierarztpraxis an?',
    kern:
      '35,6 Prozent der Anrufe zu den Sprechzeiten drehen sich um Termine, 12,2 Prozent um Rezepte und Medikamente. Das zeigen Anrufe bei Tierarztpraxen in den USA (PupPilot, 2026).',
    land: 'USA',
    befragte: 'keine Befragung, Anrufe bei Praxen mit dem KI-Telefonassistenten von PupPilot',
    zeitraum: 'März bis September 2026',
    skala: 50,
    werte: [
      { name: 'Termine', wert: 35.6 },
      { name: 'Rezepte', wert: 12.2 },
      { name: 'einfache Fragen', wert: 10 },
      { name: 'Krankheit oder Verletzung', wert: 9.6 },
      { name: 'Rechnung', wert: 4.5 },
      { name: 'Unterlagen', wert: 3.9 },
      { name: 'Notfall', wert: 2.6 },
    ],
    hinweis:
      'Ein Anruf kann mehrere Gründe haben, und nicht alle Gründe sind aufgeführt. Die Praxen sind Kunden von PupPilot und keine Zufallsauswahl. PupPilot verkauft den Telefonassistenten. Die Balken enden bei 50 Prozent.',
    quelle: PUPPILOT,
    felder: [],
  },
  {
    id: 'anrufe-uhrzeit-weitergabe-usa',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Wann geht in der Tierarztpraxis niemand ans Telefon?',
    kern:
      'Um 13 Uhr nahm bei 35,2 Prozent der weitergeleiteten Anrufe niemand aus dem Team ab, um 8 Uhr bei 19,7 Prozent. Das zeigen Anrufe bei Tierarztpraxen in den USA (PupPilot, 2026).',
    land: 'USA',
    befragte: 'keine Befragung, Anrufe bei Praxen mit dem KI-Telefonassistenten von PupPilot',
    zeitraum: 'März bis September 2026',
    skala: 50,
    werte: [
      { name: '8 Uhr', wert: 19.7 },
      { name: '9 Uhr', wert: 23.1 },
      { name: '10 Uhr', wert: 21.3 },
      { name: '11 Uhr', wert: 27.4 },
      { name: '12 Uhr', wert: 32.9 },
      { name: '13 Uhr', wert: 35.2 },
      { name: '14 Uhr', wert: 30 },
      { name: '15 Uhr', wert: 28.2 },
      { name: '16 Uhr', wert: 27.4 },
      { name: '17 Uhr', wert: 29.4 },
    ],
    hinweis:
      'Gemessen sind nur Anrufe, die der KI-Assistent schon angenommen hatte und dann an das Team weitergab. Es sind also keine verpassten Anrufe im üblichen Sinn. PupPilot verkauft den Telefonassistenten. Die Balken enden bei 50 Prozent.',
    quelle: PUPPILOT,
    felder: [],
  },
  {
    id: 'anrufe-termin-ergebnis-usa',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Wie viele Anrufe in der Tierarztpraxis enden mit einem Termin?',
    kern:
      'Von 100 Anrufen bei Tierarztpraxen in den USA erreichten 74 einen Menschen, bei 34 ging es um einen möglichen Termin und 22 endeten mit einer Buchung (Patient Prism, 2025).',
    land: 'USA',
    befragte: 'keine Befragung, 568.309 Anrufe bei 384 Standorten',
    zeitraum: '2025',
    werte: [
      { name: 'einen Menschen erreicht', wert: 74 },
      { name: 'Termin möglich', wert: 34 },
      { name: 'Termin gebucht', wert: 22 },
    ],
    hinweis:
      'Die Zahlen stammen von Patient Prism, einem Anbieter für die Auswertung von Telefonaten, und stehen in einem Fachbeitrag des Firmenchefs. Wie die Standorte ausgewählt wurden, steht dort nicht.',
    quelle: PATIENT_PRISM,
    felder: [2],
  },
  {
    id: 'arztpraxen-telefon-unzufrieden',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Wie zufrieden sind Patienten mit der Erreichbarkeit von Arztpraxen?',
    kern:
      '44 Prozent der gesetzlich Versicherten in Deutschland sind mit der telefonischen Erreichbarkeit von Arztpraxen unzufrieden (GKV-Spitzenverband, 2024, Humanmedizin).',
    land: 'Deutschland',
    befragte: '3.512 gesetzlich Versicherte von 18 bis 80 Jahren, online befragt',
    zeitraum: '5. März bis 29. April 2024',
    werte: [
      { name: 'unzufrieden mit der Erreichbarkeit', wert: 44 },
      { name: 'in fünf Jahren schlechter geworden', wert: 42 },
    ],
    hinweis:
      'Die Umfrage betrifft Arztpraxen und keine Tierarztpraxen. Eine vergleichbare Umfrage unter Tierhaltern in Deutschland haben wir nicht gefunden. Auftraggeber ist der Verband der gesetzlichen Krankenkassen.',
    quelle: GKV_TELEFON,
    felder: [],
  },
  {
    id: 'ki-telefon-arztpraxen',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Wie viele Arztpraxen setzen KI am Telefon ein?',
    kern:
      '12 Prozent der Arztpraxen in Deutschland nutzen KI als Telefonassistenz, 48 Prozent nutzen KI für irgendeine Aufgabe (PraxisBarometer der KBV, 2026, Humanmedizin).',
    land: 'Deutschland',
    befragte: 'rund 2.300 ärztliche und psychotherapeutische Praxen, der Wert gilt für Arztpraxen',
    zeitraum: '2026',
    werte: [
      { name: 'KI insgesamt', wert: 48 },
      { name: 'Recherche', wert: 30 },
      { name: 'Übersetzung', wert: 16 },
      { name: 'Dokumentation', wert: 13 },
      { name: 'Telefonassistenz', wert: 12 },
    ],
    hinweis:
      'Die Umfrage betrifft Arztpraxen und keine Tierarztpraxen. Mehrere Antworten waren möglich. Psychotherapeutische Praxen setzen KI seltener ein und sind in diesen Werten nicht enthalten.',
    quelle: KBV_2026,
    felder: [4],
  },
  {
    id: 'ki-stimme-akzeptanz-oesterreich',
    gruppe: 'telefon',
    thema: TELEFON,
    titel: 'Wollen Menschen mit einer KI telefonieren?',
    kern:
      '50 Prozent der Befragten in Österreich lehnen KI-Stimmen im Kundenservice ab, 40 Prozent finden sie akzeptabel (Tietoevry, 2025).',
    land: 'Österreich',
    befragte: '1.000 Personen von 16 bis 65 Jahren, online befragt',
    zeitraum: '14. bis 21. März 2025',
    werte: [
      { name: 'lehnen sie ab', wert: 50 },
      { name: 'finden sie akzeptabel', wert: 40 },
      { name: 'unentschieden', wert: 10 },
    ],
    hinweis:
      'Gefragt wurde nach Hotlines von Unternehmen und nicht nach Tierarztpraxen. Auftraggeber ist Tietoevry, ein IT-Dienstleister, der solche Systeme baut.',
    quelle: VOICEBOT_AT,
    felder: [],
  },
  {
    id: 'notdienst-hinweis-dach',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wie viele Tierarztpraxen nennen den Notdienst auf ihrer Startseite?',
    kern:
      '75,3 Prozent der Praxis-Websites in Deutschland nennen auf der Startseite Notfall oder Notdienst. In der Schweiz sind es 87,7 und in Österreich 52,9 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'Schweiz', wert: 87.7 },
      { name: 'Deutschland', wert: 75.3 },
      { name: 'Österreich', wert: 52.9 },
    ],
    hinweis:
      'Gezählt sind Wörter wie Notfall, Notdienst oder Urgence auf der Startseite. Ob die Praxis selbst Notdienst leistet oder nur auf andere verweist, zeigt die Zahl nicht. Manche Praxis nennt den Notdienst erst auf einer Unterseite.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [10],
  },
  {
    id: 'notdienst-verweise-deutschland',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wie verweisen deutsche Praxis-Websites auf den Notdienst?',
    kern:
      '52,0 Prozent der Praxis-Websites in Deutschland haben auf der Startseite einen eigenen Menüpunkt oder Link zum Notfall. 12,0 Prozent verlinken von dort direkt einen Notdienst, eine Tierärztekammer oder eine andere Klinik (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'Notfall oder Notdienst im Text', wert: 75.3 },
      { name: 'Menüpunkt oder Link dazu', wert: 52.0 },
      { name: 'Link zu Notdienst, Kammer oder Klinik', wert: 12.0 },
    ],
    hinweis:
      'Eine Website kann in mehreren Balken vorkommen. Links auf Unterseiten sind nicht mitgezählt, die Werte sind also Untergrenzen. Telefonnummern im Text zählen nicht als Link.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'notdienst-dringlichkeit-berlin',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wie dringend sind die Fälle im tierärztlichen Notdienst?',
    kern:
      '54,7 Prozent der Hunde und Katzen, die 2021 in den Notdienst einer Berliner Kleintierpraxis kamen, waren nach Einschätzung der Studie keine Notfälle. 22,4 Prozent mussten sofort oder sehr dringend behandelt werden.',
    land: 'Deutschland',
    befragte: 'keine Befragung, 4.579 Notdienstbesuche in einer Praxis in Berlin',
    zeitraum: 'Januar bis Dezember 2021',
    werte: [
      { name: 'nicht dringend', wert: 6.9 },
      { name: 'normal', wert: 47.9 },
      { name: 'dringend', wert: 22.9 },
      { name: 'sehr dringend', wert: 9.7 },
      { name: 'sofort', wert: 12.7 },
    ],
    hinweis:
      'Die Daten stammen aus einer einzigen großen Praxis und lassen sich nicht auf ganz Deutschland übertragen. Die Dringlichkeit wurde nachträglich aus den Akten bestimmt. Tierhalter wussten das beim Anruf nicht.',
    quelle: NOTDIENST_BERLIN,
    felder: [],
  },
  {
    id: 'notdienst-hunde-katzen',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wer ist im Notdienst öfter in Lebensgefahr, Hund oder Katze?',
    kern:
      '24,8 Prozent der Katzen im Notdienst einer Berliner Praxis waren in Lebensgefahr, bei den Hunden waren es 7,4 Prozent (4.579 Besuche, 2021).',
    land: 'Deutschland',
    befragte: 'keine Befragung, 3.189 Besuche mit Hunden und 1.390 mit Katzen in einer Praxis in Berlin',
    zeitraum: 'Januar bis Dezember 2021',
    werte: [
      { name: 'Katzen: Behandlung sofort nötig', wert: 24.8 },
      { name: 'Hunde: Behandlung sofort nötig', wert: 7.4 },
      { name: 'Katzen: kein Notfall', wert: 44.3 },
      { name: 'Hunde: kein Notfall', wert: 59.2 },
    ],
    hinweis:
      'Warum Katzen häufiger in Lebensgefahr sind, lässt sich aus den Akten nicht ablesen. Es sind Zahlen aus einer einzigen Praxis.',
    quelle: NOTDIENST_BERLIN,
    felder: [],
  },
  {
    id: 'notdienst-anrufe-thueringen',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wie oft rufen Tierhalter eine zentrale Notdienstnummer an?',
    kern:
      'Rund 21.500 Anrufe gingen 2023 bei der zentralen Notdienstnummer für Tiere in Thüringen ein, 2020 waren es 6.003.',
    land: 'Deutschland (Thüringen)',
    befragte: 'keine Befragung, Anrufe bei der landesweiten Nummer',
    zeitraum: '2020 bis 2023',
    einheit: 'anrufe',
    weitereQuellen: [THUERINGEN_2022],
    werte: [
      { name: '2020', wert: 6003 },
      { name: '2021 bis Ende November', wert: 17753 },
      { name: '2023, gerundet', wert: 21500 },
    ],
    hinweis:
      'Erst seit Juli 2021 sind alle Kreise für Kleintiere angeschlossen, der Anstieg liegt also auch am Ausbau. Für 2022 nennen die Antworten der Landesregierung keine Zahl. Vergleichbare Zahlen anderer Länder haben wir nicht gefunden.',
    quelle: THUERINGEN_2024,
    felder: [],
  },
  {
    id: 'videoberatung-notfall-usa',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wie oft schickt eine Videoberatung den Hund in die Notfallklinik?',
    kern:
      'Bei 23 Prozent der Hunde mit Magen-Darm-Beschwerden empfahlen Tierärzte in einer Videoberatung in den USA, sofort in eine Notfallklinik zu fahren (1.575 Beratungen, 2020 bis 2023).',
    land: 'USA',
    befragte: 'keine Befragung, 1.575 Videoberatungen zu Hunden mit Magen-Darm-Beschwerden',
    zeitraum: 'Auszüge aus 2020, 2021 und Januar 2023',
    werte: [
      { name: 'Notfallklinik empfohlen', wert: 23 },
      { name: 'nicht empfohlen', wert: 77 },
    ],
    hinweis:
      'Ob die Empfehlung richtig war, wurde nicht geprüft. Niemand hat nachgefragt, wie es den Hunden später ging. Der Erstautor arbeitet beim Anbieter der Videoberatung.',
    quelle: VETTRIAGE,
    felder: [7],
  },
  {
    id: 'notfallanrufe-tageszeit-usa',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Wann rufen Tierhalter wegen eines Notfalls an?',
    kern:
      'Zwischen Mitternacht und 6 Uhr geht es in 29,5 Prozent der Anrufe bei Tierarztpraxen in den USA um einen Notfall, während der Sprechzeiten in 3,9 Prozent (PupPilot, 2026).',
    land: 'USA',
    befragte: 'keine Befragung, Anrufe bei Praxen mit dem KI-Telefonassistenten von PupPilot',
    zeitraum: 'März bis September 2026',
    skala: 50,
    werte: [
      { name: 'Sprechzeiten', wert: 3.9 },
      { name: 'außerhalb der Sprechzeiten', wert: 13.8 },
      { name: 'Wochenende außerhalb der Sprechzeiten', wert: 20.6 },
      { name: 'Mitternacht bis 6 Uhr', wert: 29.5 },
    ],
    hinweis:
      'Gezählt sind nur Anrufe, bei denen die Dringlichkeit genannt wurde. Als Notfall gilt, was der Anrufer so beschreibt. Die Zeiträume überschneiden sich. PupPilot verkauft den Telefonassistenten. Die Balken enden bei 50 Prozent.',
    quelle: PUPPILOT,
    felder: [],
  },
  {
    id: 'niemand-geht-ans-telefon-usa',
    gruppe: 'notdienst',
    thema: NOTDIENST,
    titel: 'Was tun Tierhalter, wenn nachts niemand ans Telefon geht?',
    kern:
      '32 Prozent der Tierhalter in den USA würden eine andere Praxis oder einen anderen Dienst anrufen, wenn außerhalb der Sprechzeiten niemand abnimmt. 19 Prozent würden es später noch einmal versuchen (GuardianVets, 2026).',
    land: 'USA',
    befragte: 'fast 10.000 Antworten von Tierhaltern nach einem Anruf außerhalb der Sprechzeiten',
    zeitraum: 'nicht angegeben, abgerufen im Dezember 2026',
    skala: 50,
    werte: [
      { name: 'andere Praxis oder anderen Dienst anrufen', wert: 32 },
      { name: 'direkt in die Notfallklinik', wert: 19 },
      { name: 'später noch einmal anrufen', wert: 19 },
      { name: 'das Tier zu Hause beobachten', wert: 13 },
      { name: 'im Internet suchen', wert: 9 },
      { name: 'etwas anderes', wert: 8 },
    ],
    hinweis:
      'GuardianVets nimmt für Praxen nachts die Anrufe an und verdient daran. Alle Befragten hatten jemanden erreicht, die Antworten beschreiben also nur, was sie sonst getan hätten. Die Balken enden bei 50 Prozent.',
    quelle: GUARDIANVETS,
    felder: [],
  },
  {
    id: 'shop-verweise-dach',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Wie viele Tierarztpraxen verweisen auf einen Onlineshop?',
    kern:
      '22,7 Prozent der Praxis-Websites in der Schweiz verweisen auf der Startseite auf einen Shop. In Österreich sind es 7,4 und in Deutschland 5,8 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '30.12.2026',
    skala: 50,
    werte: [
      { name: 'Schweiz', wert: 22.7 },
      { name: 'Österreich', wert: 7.4 },
      { name: 'Deutschland', wert: 5.8 },
    ],
    hinweis:
      'Gezählt sind Links auf der Startseite, zum eigenen Shop oder zu dem eines Händlers oder Herstellers. Ob man dort alles online bestellen kann, haben wir nicht geprüft. Für die Schweiz beträgt die statistische Unsicherheit rund 7 Prozentpunkte. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [13],
  },
  {
    id: 'shop-verweise-deutschland',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Wohin führen die Shop-Links deutscher Tierarztpraxen?',
    kern:
      '4,0 Prozent der Praxis-Websites in Deutschland verlinken den Shop eines bekannten Händlers oder Futterherstellers, 1,8 Prozent nur einen eigenen oder anderen Shop (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '30.12.2026',
    skala: 10,
    werte: [
      { name: 'Shop von Händler oder Hersteller', wert: 4.0 },
      { name: 'davon Tierarzt24', wert: 2.8 },
      { name: 'nur eigener oder anderer Shop', wert: 1.8 },
      { name: 'Bestellseite für Medikamente oder Futter', wert: 1.6 },
    ],
    hinweis:
      'Gezählt sind Links auf der Startseite, die Werte sind also Untergrenzen. Eine Website kann in mehreren Balken vorkommen. Die Balken enden bei 10 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'einkauf-online-oder-geschaeft',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Kaufen Tierhalter eher online oder im Geschäft?',
    kern:
      '45 Prozent der befragten Tierhalter in Deutschland kaufen überwiegend im Geschäft, 41 Prozent überwiegend online (Haustier-Studie 2026/2027).',
    land: 'Deutschland',
    befragte: '1.157 Tierhalter, online befragt',
    zeitraum: 'veröffentlicht am 3. Dezember 2026',
    weitereQuellen: [ZZF_MARKT],
    werte: [
      { name: 'überwiegend im Geschäft', wert: 45 },
      { name: 'überwiegend online', wert: 41 },
    ],
    hinweis:
      'Zu den übrigen 14 Prozent steht im Bericht nichts. Wer online befragt wird, kauft vermutlich auch häufiger online. Firmen der Heimtierbranche haben die Studie unterstützt. Laut Verbänden der Branche kauften 2025 61 Prozent der Tierhalter auf beiden Wegen und rund ein Drittel nur im Geschäft.',
    quelle: HAUSTIERSTUDIE_2026,
    felder: [],
  },
  {
    id: 'wuensche-zoofachmarkt',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Was wünschen sich Kunden vom Zoofachmarkt?',
    kern:
      '42 Prozent der befragten Tierhalter in Deutschland wünschen sich vom Zoofachmarkt zusätzlich einen Onlineshop, 35 Prozent wollen online bestellen und im Markt abholen (Haustier-Studie 2026/2027).',
    land: 'Deutschland',
    befragte: '1.157 Tierhalter, online befragt',
    zeitraum: 'veröffentlicht am 3. Dezember 2026',
    werte: [
      { name: 'Kunden- oder Treuekarte', wert: 43 },
      { name: 'Onlineshop', wert: 42 },
      { name: 'online bestellen, im Markt abholen', wert: 35 },
    ],
    hinweis:
      'Gefragt war nach Zoofachmärkten. Ob Tierhalter dasselbe von ihrer Tierarztpraxis erwarten, zeigt die Studie nicht.',
    quelle: HAUSTIERSTUDIE_2026,
    felder: [],
  },
  {
    id: 'ki-beim-einkauf',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Kaufen Tierhalter mit Hilfe von KI ein?',
    kern:
      '32 Prozent der befragten Tierhalter in Deutschland können sich vorstellen, KI beim Einkauf für ihr Tier einzusetzen. 28 Prozent nutzen KI schon, um sich über Ernährung, Haltung oder Pflege zu informieren (Haustier-Studie 2026/2027).',
    land: 'Deutschland',
    befragte: '1.157 Tierhalter, online befragt',
    zeitraum: 'veröffentlicht am 3. Dezember 2026',
    werte: [
      { name: 'kann sich KI beim Einkauf vorstellen', wert: 32 },
      { name: 'nutzt KI, um sich zu informieren', wert: 28 },
    ],
    hinweis:
      'Rund ein Viertel nutzt KI laut Bericht auch als Entscheidungshilfe, eine genaue Zahl steht dort nicht. Etwas für möglich zu halten heißt noch nicht, es zu tun.',
    quelle: HAUSTIERSTUDIE_2026,
    felder: [],
  },
  {
    id: 'futterkauf-belgien',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Wo kaufen Tierhalter in Belgien Futter?',
    kern:
      '58 Prozent der Tierhalter in Belgien kaufen mindestens einmal im Jahr Futter im Internet, 2025 waren es 52 Prozent. 40 Prozent kaufen mindestens einmal im Jahr Futter beim Tierarzt (Bepefa, April 2026).',
    land: 'Belgien',
    befragte: 'Tierhalter unter 1.500 Befragten',
    zeitraum: 'April 2026',
    werte: [
      { name: 'Tierfachgeschäft', wert: 72 },
      { name: 'Supermarkt', wert: 68 },
      { name: 'Internet', wert: 58 },
      { name: 'Tierarzt', wert: 40 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Auftraggeber ist der belgische Verband der Tierfutterhersteller. Wie viel die Tierhalter auf jedem Weg ausgeben, steht nicht dabei. In Deutschland nannten Anfang 2025 nur 1 Prozent der Hundehalter den Tierarzt als Ort des Futterkaufs. Dort zählte offenbar nur eine Antwort, und Auftraggeber war ein Futterhersteller (Butternut Box).',
    quelle: BEPEFA,
    weitereQuellen: [BUTTERNUT],
    felder: [],
  },
  {
    id: 'medikamente-kaufort-usa',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Wo kaufen Tierhalter in den USA Medikamente?',
    kern:
      '37 Prozent der Hunde- und Katzenhalter in den USA kaufen Medikamente für ihr Tier in der Praxis, 31 Prozent bei einer Online-Apotheke für Tiere und 17 Prozent im Onlineshop ihrer Praxis mit Lieferung (Elanco, Oktober 2026).',
    land: 'USA',
    befragte: '1.495 Hunde- und Katzenhalter unter 2.018 Erwachsenen',
    zeitraum: '16. bis 21. Oktober 2026',
    werte: [
      { name: 'in der Tierarztpraxis', wert: 37 },
      { name: 'Online-Apotheke für Tiere', wert: 31 },
      { name: 'Supermarkt oder Warenhaus', wert: 28 },
      { name: 'Tierfachgeschäft', wert: 27 },
      { name: 'allgemeiner Onlinehandel', wert: 25 },
      { name: 'Onlineshop der Praxis mit Lieferung', wert: 17 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Elanco stellt Tierarzneimittel her und verkauft sie über mehrere dieser Wege. In Deutschland gelten strengere Regeln für den Versand, die Werte lassen sich nicht übertragen.',
    quelle: ELANCO,
    felder: [],
  },
  {
    id: 'rezept-apotheke-usa',
    gruppe: 'onlinekauf',
    thema: ONLINEKAUF,
    titel: 'Würden Tierhalter ein Tierarzt-Rezept in der Apotheke einlösen?',
    kern:
      '79 Prozent der Tierhalter in den USA hätten kein Problem damit, ein Rezept vom Tierarzt in einer Apotheke vor Ort oder im Internet einzulösen (Wolters Kluwer, Juli 2026).',
    land: 'USA',
    befragte: '1.336 Tierhalter',
    zeitraum: 'Juli 2026',
    werte: [
      { name: 'würden sehr wahrscheinlich ihre Stammapotheke nutzen', wert: 83 },
      { name: 'hätten kein Problem mit einer Apotheke', wert: 79 },
      { name: 'wollen eigene und Tier-Rezepte an einem Ort', wert: 75 },
    ],
    hinweis:
      'Wolters Kluwer verkauft Apotheken Software zur Prüfung von Tierarzneimitteln. Die 83 Prozent gelten unter der Bedingung, dass die Apotheke Rezepte für Tiere sicher und bequem abwickeln kann.',
    quelle: WOLTERS,
    felder: [],
  },
  {
    id: 'zahlungswege-praxen-dach',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Wie viele Praxis-Websites sagen, wie man bezahlen kann?',
    kern:
      '22,8 Prozent der Praxis-Websites in Deutschland nennen Karte oder Bargeld als Zahlungsweg. In der Schweiz sind es 31,2 und in Österreich 11,8 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '30.12.2026',
    skala: 50,
    werte: [
      { name: 'Schweiz', wert: 31.2 },
      { name: 'Deutschland', wert: 22.8 },
      { name: 'Österreich', wert: 11.8 },
    ],
    hinweis:
      'Gelesen sind die Startseite und bis zu drei Unterseiten zu Kosten, Zahlung oder Praxis. Angaben an anderer Stelle fehlen, die Werte sind also Untergrenzen. Für die Schweiz beträgt die statistische Unsicherheit rund 7 Prozentpunkte. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [1],
  },
  {
    id: 'zahlungswege-praxen-deutschland',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Welche Zahlungswege nennen Tierarztpraxen auf ihrer Website?',
    kern:
      '20,7 Prozent der Praxis-Websites in Deutschland nennen Kartenzahlung, 18,6 Prozent Bargeld und 3,6 Prozent Raten oder eine Finanzierung (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '30.12.2026',
    werte: [
      { name: 'Karte', wert: 20.7 },
      { name: 'Bargeld', wert: 18.6 },
      { name: 'Raten oder Finanzierung', wert: 3.6 },
      { name: 'Raten ausdrücklich ausgeschlossen', wert: 0.7 },
      { name: 'weder Karte noch Bargeld gefunden', wert: 77.2 },
    ],
    hinweis:
      'Mehrere Zahlungswege je Website sind möglich. Gezählt ist, was die Website nennt. Am Empfang kann mehr möglich sein. Die Treffer zu Raten haben wir einzeln gelesen, viele gelten nur für höhere Beträge oder in Ausnahmefällen.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [],
  },
  {
    id: 'bargeld-anteil-deutschland',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Wie oft zahlen Menschen in Deutschland noch bar?',
    kern:
      '45 Prozent aller Zahlungen im Alltag liefen 2025 in Deutschland mit Bargeld. 2008 waren es 83 Prozent (Deutsche Bundesbank).',
    land: 'Deutschland',
    befragte: '6.070 Personen ab 18 Jahren mit Zahlungstagebuch über drei Tage (2025)',
    zeitraum: '2008 bis 2025, zuletzt September bis Dezember 2025',
    werte: [
      { name: '2008', wert: 83 },
      { name: '2011', wert: 82 },
      { name: '2014', wert: 79 },
      { name: '2017', wert: 74 },
      { name: '2020', wert: 60 },
      { name: '2021', wert: 58 },
      { name: '2023', wert: 51 },
      { name: '2025', wert: 45 },
    ],
    hinweis:
      'Die Studie zählt alle Einkäufe im Alltag, auch im Internet. Eigene Werte für Tierarztpraxen enthält sie nicht.',
    quelle: BUNDESBANK,
    felder: [],
  },
  {
    id: 'zahlungsmittel-100-bis-500-euro',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Womit zahlen Menschen Beträge von 100 bis 500 Euro?',
    kern:
      'In Geschäften und an Tankstellen in Deutschland zahlten Kunden Beträge von 100 bis unter 500 Euro 2025 zu 57 Prozent mit Debitkarte, zu 20 Prozent bar und zu 13 Prozent mit Handy oder Uhr (Deutsche Bundesbank).',
    land: 'Deutschland',
    befragte: '6.070 Personen ab 18 Jahren mit Zahlungstagebuch über drei Tage',
    zeitraum: 'September bis Dezember 2025',
    werte: [
      { name: 'Debitkarte', wert: 57 },
      { name: 'Bargeld', wert: 20 },
      { name: 'Handy oder Uhr', wert: 13 },
      { name: 'Kreditkarte', wert: 7 },
      { name: 'Lastschrift oder Überweisung', wert: 2 },
      { name: 'Sonstiges', wert: 1 },
    ],
    hinweis:
      'Tierarztpraxen sind nicht eigens ausgewiesen. Der Vergleich passt nur grob, weil die Beträge ähnlich sind.',
    quelle: BUNDESBANK,
    felder: [],
  },
  {
    id: 'tierarztkosten-sorgen-deutschland',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Sorgen sich Tierhalter wegen der Tierarztkosten?',
    kern:
      '56 Prozent der Hunde- und Katzenhalter in Deutschland sorgen sich, ob sie die beste Behandlung für ihr Tier bezahlen könnten. 81 Prozent finden die Tierarztkosten deutlich gestiegen und zu teuer (YouGov, Juli 2026).',
    land: 'Deutschland',
    befragte: 'Hundehalter (480) und Katzenhalter (521) unter 2.170 Erwachsenen',
    zeitraum: '10. bis 13. Juli 2026',
    werte: [
      { name: 'will auf hohe Kosten vorbereitet sein', wert: 85 },
      { name: 'Kosten gestiegen und zu teuer', wert: 81 },
      { name: 'Sorge, die beste Behandlung zahlen zu können', wert: 56 },
    ],
    hinweis:
      'Gefragt war die Zustimmung zu Aussagen. Wie viele Tierhalter eine Behandlung tatsächlich nicht bezahlen konnten, zeigt die Umfrage nicht.',
    quelle: YOUGOV_KOSTEN,
    felder: [],
  },
  {
    id: 'ratenzahlung-tieraerzte-usa',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Was bieten Tierärzte an, wenn das Geld nicht reicht?',
    kern:
      '81 Prozent der Tierärzte in den USA schlagen immer oder oft eine andere Behandlung vor, wenn Tierhalter wegen der Kosten ablehnen. 41 Prozent bieten immer oder oft Ratenzahlung an (Gallup, Herbst 2025).',
    land: 'USA',
    befragte: '933 praktizierende Kleintierärzte',
    zeitraum: '9. September bis 5. Oktober 2025',
    werte: [
      { name: 'andere Behandlung, immer oder oft', wert: 81 },
      { name: 'Ratenzahlung, immer oder oft', wert: 41 },
    ],
    hinweis:
      'Auftraggeber ist die Stiftung PetSmart Charities. In den USA zahlen Tierhalter andere Preise als in Deutschland, eine Gebührenordnung gibt es dort nicht.',
    quelle: GALLUP_TIERAERZTE,
    felder: [],
  },
  {
    id: 'ratenzahlung-tierhalter-usa',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Wie vielen Tierhaltern wurde schon eine Ratenzahlung angeboten?',
    kern:
      '23 Prozent der Hunde- und Katzenhalter in den USA wurde schon einmal eine Ratenzahlung beim Tierarzt angeboten. 64 Prozent könnten mit zinslosen Raten über ein Jahr mindestens das Doppelte bezahlen (Gallup, 2024/25).',
    land: 'USA',
    befragte: '2.498 Hunde- und Katzenhalter',
    zeitraum: '13. November 2024 bis 9. Januar 2025',
    werte: [
      { name: 'hat schon auf eine Behandlung verzichtet', wert: 52 },
      { name: 'Ratenzahlung schon angeboten bekommen', wert: 23 },
      { name: 'könnte mit Raten das Doppelte zahlen', wert: 64 },
    ],
    hinweis:
      'Auftraggeber ist die Stiftung PetSmart Charities. Beim Verzicht waren in 71 Prozent der Fälle die Kosten ein Grund.',
    quelle: GALLUP_TIERHALTER,
    felder: [],
  },
  {
    id: 'ratenzahlung-websites-usa',
    gruppe: 'bezahlen',
    thema: BEZAHLEN,
    titel: 'Wie oft stehen Raten auf Praxis-Websites in den USA?',
    kern:
      '51 Prozent der Websites von Tierarztpraxen mit vollem Angebot in den USA nennen eine Möglichkeit, später oder in Raten zu zahlen. Bei Notfallkliniken sind es 65 Prozent (Help My Pet, November 2026).',
    land: 'USA',
    befragte: '1.206 Websites, darunter 293 Praxen mit vollem Angebot und 210 Notfallkliniken',
    zeitraum: 'veröffentlicht am 17. November 2026',
    werte: [
      { name: 'Notfallkliniken', wert: 65 },
      { name: 'Kliniken von Universitäten', wert: 56 },
      { name: 'Praxen mit vollem Angebot', wert: 51 },
      { name: 'Praxen mit niedrigen Preisen', wert: 18 },
      { name: 'Kastrationspraxen', wert: 11 },
    ],
    hinweis:
      'Die Auswahl enthält viele Notfallkliniken und günstige Praxen, sie steht nicht für alle Praxen der USA. Mitgezählt sind auch Kreditkarten für Behandlungskosten. Der Wert für Deutschland ist deshalb nur grob vergleichbar. In Großbritannien nennen weniger als 40 Prozent der Praxen Preise auf ihrer Website (Wettbewerbsbehörde CMA, März 2026).',
    quelle: HELPMYPET,
    weitereQuellen: [CMA_ABSCHLUSS],
    felder: [],
  },
  {
    id: 'ki-nutzung-tierhalter-dach',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Wie viele Tierhalter haben schon eine KI zu ihrem Tier befragt?',
    kern:
      '58 Prozent der befragten Tierhalter in Deutschland, Österreich und der Schweiz haben schon ein KI-Werkzeug wie ChatGPT zu ihrem Tier befragt. Europaweit sind es 52 Prozent (Weenect, September 2026).',
    land: 'Deutschland, Österreich, Schweiz und weitere Länder Europas',
    befragte: '1.824 Kunden des GPS-Tracker-Herstellers Weenect aus Europa, nicht repräsentativ',
    zeitraum: 'September 2026',
    weitereQuellen: [WEENECT],
    werte: [
      { name: 'Deutschland, Österreich, Schweiz', wert: 58 },
      { name: 'Europa insgesamt', wert: 52 },
      { name: 'Europa, regelmäßige Nutzung', wert: 21 },
    ],
    hinweis:
      'Befragt wurden nur Kunden eines Herstellers von GPS-Trackern. Sie haben schon Technik für ihr Tier gekauft, bei allen Tierhaltern dürfte der Anteil niedriger liegen.',
    quelle: WEENECT_PRESSE,
    felder: [4],
  },
  {
    id: 'ki-nutzung-tierhalter-alter',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Nutzen auch ältere Tierhalter KI?',
    kern:
      '40 Prozent der befragten Tierhalter ab 65 Jahren haben schon eine KI zu ihrem Tier befragt. In den jüngeren Altersgruppen sind es 54 bis 57 Prozent (Weenect, September 2026).',
    land: 'Europa',
    befragte: '1.824 Kunden des GPS-Tracker-Herstellers Weenect aus Europa, nicht repräsentativ',
    zeitraum: 'September 2026',
    werte: [
      { name: 'unter 35 Jahre', wert: 55 },
      { name: '35 bis 49 Jahre', wert: 57 },
      { name: '50 bis 64 Jahre', wert: 54 },
      { name: 'ab 65 Jahre', wert: 40 },
    ],
    hinweis:
      'Die Hälfte der Befragten ist 54 Jahre oder älter. Wie viele Personen in jeder Altersgruppe geantwortet haben, steht nicht in der Quelle.',
    quelle: WEENECT,
    felder: [],
  },
  {
    id: 'ki-themen-tierhalter',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Was fragen Tierhalter die KI?',
    kern:
      '72 Prozent der Tierhalter, die KI nutzen, fragen nach Gesundheit und Symptomen. 28 Prozent haben die KI in einem Notfall gefragt (Weenect, September 2026).',
    land: 'Europa',
    befragte: '941 Kunden des GPS-Tracker-Herstellers Weenect aus Europa, die KI schon für ihr Tier genutzt haben',
    zeitraum: 'September 2026',
    werte: [
      { name: 'Gesundheit und Symptome', wert: 72 },
      { name: 'Ernährung', wert: 39 },
      { name: 'Produkte vergleichen', wert: 39 },
      { name: 'Verhalten und Erziehung', wert: 28 },
      { name: 'Hilfe im Notfall', wert: 28 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich, gezeigt sind die fünf häufigsten im Text der Quelle. Halter von Katzen fragen öfter nach Gesundheit (76 Prozent) als Halter von Hunden (68 Prozent).',
    quelle: WEENECT,
    felder: [7],
  },
  {
    id: 'ki-vertrauen-quellen-tierhalter',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Wem vertrauen Tierhalter mehr: Tierarzt, KI oder Google?',
    kern:
      'Bei 95 Prozent der Tierhalter, die KI nutzen, gehört der Tierarzt zu den drei wichtigsten Quellen. Die KI kommt auf 41 Prozent, Google auf 32 Prozent (Weenect, September 2026).',
    land: 'Europa',
    befragte: '941 Kunden des GPS-Tracker-Herstellers Weenect aus Europa, die KI schon für ihr Tier genutzt haben',
    zeitraum: 'September 2026',
    werte: [
      { name: 'Tierarzt', wert: 95 },
      { name: 'eigene Erfahrung', wert: 81 },
      { name: 'KI', wert: 41 },
      { name: 'Google', wert: 32 },
      { name: 'Fachhandel', wert: 25 },
      { name: 'Freunde und Familie', wert: 20 },
      { name: 'soziale Netzwerke', wert: 7 },
    ],
    hinweis:
      'Jeder konnte drei Quellen nennen. Wer KI nie nutzt, wurde hier nicht gefragt. 82 Prozent setzten den Tierarzt auf Platz eins, 2 Prozent die KI.',
    quelle: WEENECT,
    felder: [1],
  },
  {
    id: 'ki-bedenken-tierhalter',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Welche Bedenken haben Tierhalter bei KI?',
    kern:
      '56 Prozent der Tierhalter, die KI nutzen, sorgen sich wegen falscher medizinischer Ratschläge. In Deutschland, Österreich und der Schweiz sind es 65 Prozent (Weenect, September 2026).',
    land: 'Europa',
    befragte: '941 Kunden des GPS-Tracker-Herstellers Weenect aus Europa, die KI schon für ihr Tier genutzt haben',
    zeitraum: 'September 2026',
    weitereQuellen: [WEENECT_PRESSE],
    werte: [
      { name: 'falsche medizinische Ratschläge', wert: 56 },
      { name: 'unzuverlässige oder alte Informationen', wert: 38 },
      { name: 'Antwort passt nicht zum eigenen Tier', wert: 37 },
      { name: 'widersprüchliche Antworten', wert: 34 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich, die Balken zeigen die Werte für ganz Europa. Gefragt wurden nur Tierhalter, die KI schon für ihr Tier nutzen.',
    quelle: WEENECT,
    felder: [],
  },
  {
    id: 'ki-ratquelle-grossbritannien',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Holen sich Tierhalter Rat bei der KI?',
    kern:
      '10 Prozent der Tierhalter in Großbritannien holen sich Rat zur Haltung ihres Tieres bei KI-Werkzeugen wie ChatGPT oder Gemini, 64 Prozent beim Tierarzt (YouGov für die RSPCA, März 2026).',
    land: 'Großbritannien',
    befragte: 'Tierhalter unter 5.619 Erwachsenen, die Umfrage ist repräsentativ gewichtet',
    zeitraum: '11. bis 31. März 2026',
    werte: [
      { name: 'Tierarzt', wert: 64 },
      { name: 'KI-Werkzeug', wert: 10 },
    ],
    hinweis:
      'Weitere Ratgeber nennt die Zusammenfassung nicht. Wie viele der 5.619 Befragten ein Tier halten, steht dort auch nicht. Auftraggeber sind drei Tierschutzorganisationen.',
    quelle: RSPCA,
    felder: [],
  },
  {
    id: 'ki-gegen-praxis-usa',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Wo finden Tierhalter die KI besser als die Praxis?',
    kern:
      '75 Prozent der Tierhalter in den USA halten Auskünfte der Tierarztpraxis für vertrauenswürdiger als die einer KI, 10 Prozent sehen es umgekehrt. Beim Tempo liegen beide fast gleichauf (HABRI und Chewy Health, 2026).',
    land: 'USA',
    befragte: '2.008 Hunde- und Katzenhalter von 18 bis 70 Jahren, repräsentativ nach Alter und Geschlecht',
    zeitraum: '12. bis 20. Mai 2026',
    werte: [
      { name: 'vertrauenswürdig: Praxis', wert: 75 },
      { name: 'vertrauenswürdig: KI', wert: 10 },
      { name: 'genau: Praxis', wert: 72 },
      { name: 'genau: KI', wert: 11 },
      { name: 'schnell: Praxis', wert: 44 },
      { name: 'schnell: KI', wert: 40 },
    ],
    hinweis:
      'Gezeigt sind drei von zwölf Eigenschaften. Was die übrigen Befragten antworteten, steht nicht im Bericht. Beteiligt ist Chewy, ein Händler für Tierbedarf mit eigenen Tierarztpraxen.',
    quelle: HABRI_KI,
    felder: [],
  },
  {
    id: 'chatgpt-gegen-tierarzt-blindtest',
    gruppe: 'tierhalter-ki',
    thema: TIERHALTER_KI,
    titel: 'Wie schneidet ChatGPT im Blindtest gegen einen Tierarzt ab?',
    kern:
      '88 Prozent der Testpersonen vertrauten den Antworten von ChatGPT, 80 Prozent denen eines Tierarztes. Ob die Antworten fachlich stimmten, wurde nicht geprüft (Universität Edinburgh, 2026).',
    land: 'Großbritannien',
    befragte: '201 Personen, davon 58 ohne beruflichen Bezug, die übrigen vor allem Tierärzte und Studierende der Tiermedizin',
    zeitraum: 'veröffentlicht im Oktober 2026',
    werte: [
      { name: 'Vertrauen: ChatGPT', wert: 88 },
      { name: 'Vertrauen: Tierarzt', wert: 80 },
      { name: 'einfühlsam: ChatGPT', wert: 93.6 },
      { name: 'einfühlsam: Tierarzt', wert: 45.8 },
    ],
    hinweis:
      'Verglichen wurden zwei Fälle aus einem Internetforum und nur ein einziger Tierarzt. Die Testpersonen wussten nicht, von wem die Antwort kam. ChatGPT lief in einer Version von Mai 2024.',
    quelle: GRIOT,
    felder: [4],
  },
  {
    id: 'studien-frei-lesbar',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Wie viele tiermedizinische Fachartikel sind frei lesbar?',
    kern:
      '63,3 Prozent der Fachartikel zur Tiermedizin aus dem Jahr 2025 lassen sich kostenlos im Volltext lesen. Bei Artikeln aus dem Jahr 2005 sind es 23,5 Prozent (eigene Abfrage in PubMed).',
    land: 'weltweit',
    befragte: 'Fachartikel in PubMed mit dem Schlagwort „veterinary“, 2025 waren es 18.045',
    zeitraum: 'Erscheinungsjahre 2005 bis 2025, Abfrage am 30.12.2026',
    werte: [
      { name: 'erschienen 2005', wert: 23.5 },
      { name: 'erschienen 2009', wert: 28.1 },
      { name: 'erschienen 2013', wert: 34.5 },
      { name: 'erschienen 2017', wert: 39.8 },
      { name: 'erschienen 2021', wert: 48.7 },
      { name: 'erschienen 2025', wert: 63.3 },
    ],
    hinweis:
      'Gezählt ist, was PubMed heute als frei zugänglich führt. Manche Artikel wurden erst Jahre nach dem Erscheinen frei. Die meisten sind auf Englisch.',
    quelle: PUBMED_VET,
    felder: [11],
  },
  {
    id: 'fachartikel-tiermedizin-jahr',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Wie viele Fachartikel zur Tiermedizin erscheinen im Jahr?',
    kern:
      '18.045 Fachartikel zur Tiermedizin aus dem Jahr 2025 stehen in der Datenbank PubMed. Aus dem Jahr 2005 sind es 9.074, also rund halb so viele (eigene Abfrage).',
    land: 'weltweit',
    befragte: 'Fachartikel in PubMed mit dem Schlagwort „veterinary“',
    zeitraum: 'Erscheinungsjahre 2005 bis 2025, Abfrage am 30.12.2026',
    einheit: 'artikel',
    werte: [
      { name: '2005', wert: 9074 },
      { name: '2009', wert: 11689 },
      { name: '2013', wert: 15076 },
      { name: '2017', wert: 15141 },
      { name: '2021', wert: 15103 },
      { name: '2025', wert: 18045 },
    ],
    hinweis:
      'Das Schlagwort vergibt die US-Bibliothek für Medizin. Artikel ohne dieses Schlagwort fehlen.',
    quelle: PUBMED_VET,
    felder: [11],
  },
  {
    id: 'nachschlagen-pferdepraxis',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Wo schlagen Pferdetierärzte Dosierungen nach?',
    kern:
      '82 Prozent der befragten Pferdetierärzte in Deutschland nutzen Fachbücher, wenn sie Antibiotika außerhalb der Zulassung einsetzen. 34,2 Prozent nutzen Leitlinien (Umfrage 2023/24).',
    land: 'Deutschland',
    befragte: '111 Tierärzte mit Pferdepraxis, die den Fragebogen vollständig ausgefüllt haben',
    zeitraum: 'März 2023 bis Januar 2024',
    werte: [
      { name: 'Fachbücher', wert: 82 },
      { name: 'Packungsbeilage', wert: 76.6 },
      { name: 'Leitlinien', wert: 34.2 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich, genannt sind die drei häufigsten. 143 von 254 Teilnehmern brachen den Fragebogen vorzeitig ab.',
    quelle: TARILLION,
    felder: [11],
  },
  {
    id: 'fachliteratur-deutschland',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Wie gut kommen Tierärzte mit Fachliteratur zurecht?',
    kern:
      '92,6 Prozent der befragten Tierärzte in Deutschland schlagen in Fachbüchern nach. 52,1 Prozent trauen sich zu, die Qualität gefundener Literatur gut zu beurteilen (Umfrage 2010/11).',
    land: 'Deutschland',
    befragte: '293 praktizierende Tierärzte in fünf Fortbildungskursen',
    zeitraum: 'Mai 2010 bis November 2011',
    werte: [
      { name: 'schlagen in Fachbüchern nach', wert: 92.6 },
      { name: 'finden passende Literatur gut oder sehr gut', wert: 68.6 },
      { name: 'können die Qualität gut beurteilen', wert: 52.1 },
      { name: 'lesen regelmäßig englische Fachzeitschriften', wert: 20.8 },
      { name: 'lesen nicht regelmäßig Fachzeitschriften', wert: 10.4 },
    ],
    hinweis:
      'Die Umfrage ist rund 15 Jahre alt, eine neuere aus Deutschland mit diesen Fragen haben wir nicht gefunden. Die Teilnehmer schätzten sich selbst ein.',
    quelle: HAIMERL,
    felder: [11, 14],
  },
  {
    id: 'fachwissen-quellen-niederlande',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Wie bleiben Tierärzte in der Kardiologie auf dem Stand?',
    kern:
      '66 Prozent der befragten Tierärzte in den Niederlanden und Belgien lernen in der Kardiologie von Kollegen, 31 Prozent lesen Fachartikel und 27 Prozent nutzen Google (Universität Utrecht, 2021).',
    land: 'Niederlande, Belgien',
    befragte: '363 Tierärzte, fast alle aus den Niederlanden',
    zeitraum: '1. Juli bis 15. August 2021',
    werte: [
      { name: 'Austausch mit Kollegen', wert: 66 },
      { name: 'Auffrischungskurse', wert: 47 },
      { name: 'Außendienst der Pharmafirmen', wert: 42 },
      { name: 'Fachbücher', wert: 36 },
      { name: 'Anruf oder E-Mail an Spezialisten', wert: 36 },
      { name: 'Leitlinien des Verbands ACVIM', wert: 36 },
      { name: 'Fachartikel', wert: 31 },
      { name: 'Google', wert: 27 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich, gezeigt ist eine Auswahl. Den Fragebogen verteilten auch zwei Pharmafirmen und eine Praxiskette.',
    quelle: STAVEREN,
    felder: [11, 14],
  },
  {
    id: 'leitlinie-nutzung-niederlande',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Nutzen Tierärzte internationale Leitlinien?',
    kern:
      '60 Prozent der befragten Tierärzte in den Niederlanden und Belgien nutzen die Leitlinie zur häufigsten Herzkrankheit des Hundes. 9 Prozent kannten sie nicht (Universität Utrecht, 2021).',
    land: 'Niederlande, Belgien',
    befragte: '363 Tierärzte, fast alle aus den Niederlanden',
    zeitraum: '1. Juli bis 15. August 2021',
    werte: [
      { name: 'nutzen die Leitlinie', wert: 60 },
      { name: 'nutzen sie nicht', wert: 40 },
      { name: 'darunter: kannten sie nicht', wert: 9 },
    ],
    hinweis:
      'Es geht um die Einteilung der Mitralklappenerkrankung in Stadien. Die erste Fassung der Leitlinie erschien 2009. Häufigster Grund, sie nicht zu nutzen, war die schwierige Einteilung.',
    quelle: STAVEREN,
    felder: [11],
  },
  {
    id: 'online-quellen-grossbritannien',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Welche Online-Quellen nutzen Tierärzte?',
    kern:
      '71 Prozent der befragten Tierärzte in Großbritannien nannten Google als Online-Quelle für tiermedizinische Informationen, 54 Prozent die Website ihrer Kammer (Universität Nottingham, 2015).',
    land: 'Großbritannien',
    befragte: '4.340 Tierärzte mit Antwort auf diese Frage',
    zeitraum: 'veröffentlicht 2015',
    werte: [
      { name: 'Google', wert: 71 },
      { name: 'Website der Kammer RCVS', wert: 54 },
      { name: 'Website des Agrarministeriums', wert: 39 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich, gezeigt sind die drei häufigsten. Die Befragung ist älter als ChatGPT. Das Institut wird von der Universität und dem Tierarzneimittelhersteller Elanco finanziert.',
    quelle: NIELSEN,
    felder: [5, 11],
  },
  {
    id: 'dosierung-quellen-exoten',
    gruppe: 'wissen',
    thema: FACHWISSEN,
    titel: 'Woher kommt die Dosierung bei Exoten?',
    kern:
      '72,9 Prozent der befragten Tierärzte schlagen Dosierungen für exotische Tiere meist in einem Arzneimittelverzeichnis nach. 10,3 Prozent nutzen dafür vor allem Fachzeitschriften (2022).',
    land: 'weltweit',
    befragte: '936 Tierärzte aus Europa, Asien, Australien, Afrika und Amerika, die Exoten behandeln',
    zeitraum: 'veröffentlicht 2022',
    werte: [
      { name: 'Arzneimittelverzeichnis', wert: 72.9 },
      { name: 'Fachzeitschriften', wert: 10.3 },
      { name: 'andere Fachbücher', wert: 7.3 },
      { name: 'Kollegen', wert: 5.0 },
      { name: 'Unterlagen aus Fortbildungen', wert: 4.1 },
    ],
    hinweis:
      'Gefragt war nach der einen häufigsten Quelle. 43,5 Prozent prüfen nur manchmal oder nie, woher die Angabe im Buch stammt.',
    quelle: GIROLAMO,
    felder: [11],
  },
  {
    id: 'google-dienste-praxis-websites',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Welche Google-Dienste stecken in Praxis-Websites?',
    kern:
      '15,4 Prozent der Tierarztpraxen mit Website in Deutschland binden Google Analytics oder den Google Tag Manager ein. 9,3 Prozent laden Schriften direkt von Google (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Google Analytics oder Tag Manager', wert: 15.4 },
      { name: 'Schriften von Google-Servern', wert: 9.3 },
      { name: 'Google Maps', wert: 6.9 },
      { name: 'Google reCAPTCHA', wert: 3.2 },
      { name: 'Matomo (Alternative zu Analytics)', wert: 1.6 },
      { name: 'Pixel von Meta (Facebook)', wert: 0.9 },
    ],
    hinweis:
      'Gezählt ist nur die Startseite. Dienste, die erst ein weiteres Skript nachlädt, fehlen. Ob Analytics auf eine Einwilligung wartet, haben wir nicht geprüft. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [1],
  },
  {
    id: 'google-analytics-praxen-dach',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Wie viele Praxis-Websites nutzen Google Analytics?',
    kern:
      '39,0 Prozent der Praxis-Websites in der Schweiz binden Google Analytics oder den Google Tag Manager ein. In Österreich sind es 29,8 und in Deutschland 15,4 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Schweiz', wert: 39.0 },
      { name: 'Österreich', wert: 29.8 },
      { name: 'Deutschland', wert: 15.4 },
    ],
    hinweis:
      'Der Tag Manager kann auch andere Werkzeuge laden. Für die Schweiz beträgt die statistische Unsicherheit rund 8 Prozentpunkte. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [],
  },
  {
    id: 'google-schriften-praxen-dach',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Wie viele Praxis-Websites laden Schriften von Google?',
    kern:
      '9,3 Prozent der Praxis-Websites in Deutschland laden Schriften direkt von Google-Servern. In Österreich sind es 11,0 und in der Schweiz 26,0 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Schweiz', wert: 26.0 },
      { name: 'Österreich', wert: 11.0 },
      { name: 'Deutschland', wert: 9.3 },
    ],
    hinweis:
      'Gezählt ist, was der Browser schon beim Öffnen der Startseite von Google holt. Für die Schweiz beträgt die statistische Unsicherheit rund 7 Prozentpunkte. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [],
  },
  {
    id: 'datenschutz-link-praxen-dach',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Wie viele Praxis-Websites verlinken Datenschutzhinweise?',
    kern:
      '89,5 Prozent der Praxis-Websites in Deutschland haben auf der Startseite einen Link zum Datenschutz. In Österreich sind es 83,1 und in der Schweiz 63,0 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    werte: [
      { name: 'Deutschland', wert: 89.5 },
      { name: 'Österreich', wert: 83.1 },
      { name: 'Schweiz', wert: 63.0 },
    ],
    hinweis:
      'Manche Praxen führen den Datenschutz im Impressum, ohne ihn auf der Startseite zu nennen. Sie fehlen hier. In der Schweiz gilt ein eigenes Datenschutzgesetz. Den Inhalt der Hinweise haben wir nicht geprüft.',
    quelle: AUSZAEHLUNG,
    felder: [],
  },
  {
    id: 'it-ausfall-arztpraxen',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Was passiert, wenn die Praxis-IT ausfällt?',
    kern:
      '78 Prozent der Arztpraxen in Deutschland wären bei einem mehrtägigen Ausfall der IT eher stark oder sehr stark eingeschränkt (Forsa für den GDV, 2018).',
    land: 'Deutschland',
    befragte: 'für Internetsicherheit zuständige Mitarbeiter von 200 Arztpraxen (Humanmedizin)',
    zeitraum: '11. Juni bis 6. Juli 2018',
    werte: [
      { name: 'sehr stark eingeschränkt', wert: 55 },
      { name: 'eher stark', wert: 23 },
      { name: 'nicht so stark', wert: 9 },
      { name: 'nur wenig', wert: 5 },
      { name: 'gar nicht', wert: 7 },
    ],
    hinweis:
      'Befragt wurden Arztpraxen, keine Tierarztpraxen. Die Umfrage ist von 2018. Auftraggeber ist der Verband der Versicherer, dessen Mitglieder Cyberversicherungen verkaufen.',
    quelle: GDV_CYBER,
    felder: [6],
  },
  {
    id: 'it-sicherheitsrichtlinie-arztpraxen',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Setzen Arztpraxen die IT-Sicherheitsrichtlinie um?',
    kern:
      '34 Prozent der befragten Arztpraxen in Deutschland haben die vorgeschriebene IT-Sicherheitsrichtlinie vollständig umgesetzt, 45 Prozent teilweise (BSI, Frühjahr 2023).',
    land: 'Deutschland',
    befragte: '1.591 Arzt- und Zahnarztpraxen, einen Teil der Fragen beantworteten 957',
    zeitraum: 'März bis Mai 2023',
    werte: [
      { name: 'vollständig', wert: 34 },
      { name: 'teilweise', wert: 45 },
      { name: 'nicht', wert: 5 },
      { name: 'weiß nicht, keine Angabe', wert: 16 },
    ],
    hinweis:
      'Die Richtlinie gilt für Praxen mit Kassenzulassung, nicht für Tierarztpraxen. 12.000 Praxen wurden angeschrieben. Wer sich für das Thema interessiert, hat vermutlich eher geantwortet.',
    quelle: BSI_SIRIPRAX,
    felder: [],
  },
  {
    id: 'patientendaten-austausch-arztpraxen',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Wie tauschen Arztpraxen Patientendaten aus?',
    kern:
      '58 Prozent der befragten Arztpraxen in Deutschland schicken Patientendaten per Briefpost an andere Praxen, 49 Prozent per Fax und 41 Prozent per E-Mail (BSI, Frühjahr 2023).',
    land: 'Deutschland',
    befragte: '1.591 Arzt- und Zahnarztpraxen',
    zeitraum: 'März bis Mai 2023',
    werte: [
      { name: 'Briefpost', wert: 58 },
      { name: 'Fax', wert: 49 },
      { name: 'Telefon', wert: 48 },
      { name: 'E-Mail', wert: 41 },
      { name: 'USB-Stick oder andere Datenträger', wert: 16 },
      { name: 'Portal zum Hoch- und Herunterladen', wert: 13 },
      { name: 'KIM, der Maildienst im Medizinwesen', wert: 11.3 },
      { name: 'Messenger', wert: 4 },
    ],
    hinweis:
      'Befragt wurden Arzt- und Zahnarztpraxen, keine Tierarztpraxen. Mehrere Antworten waren möglich. Eine solche Umfrage unter Tierarztpraxen haben wir nicht gefunden.',
    quelle: BSI_SIRIPRAX,
    felder: [6],
  },
  {
    id: 'ki-datensorge-tierhalter-usa',
    gruppe: 'sicherheit',
    thema: DATENSCHUTZ,
    titel: 'Sorgen sich Tierhalter um ihre Daten bei KI?',
    kern:
      '65 Prozent der Hunde- und Katzenhalter in den USA machen sich Sorgen, wie KI ihre persönlichen Daten nutzt (HABRI und Chewy Health, 2026).',
    land: 'USA',
    befragte: '2.008 Hunde- und Katzenhalter von 18 bis 70 Jahren, repräsentativ laut Bericht',
    zeitraum: '2026',
    werte: [
      { name: 'besorgt über die Nutzung ihrer Daten', wert: 65 },
      { name: 'nicht besorgt', wert: 35 },
    ],
    hinweis:
      'Die Frage galt KI allgemein, nicht der Tierarztpraxis. Beteiligt ist Chewy, ein Händler für Tierbedarf mit eigenen Tierarztpraxen.',
    quelle: HABRI_KI,
    felder: [4],
  },
  {
    id: 'soziale-netzwerke-praxen',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Wie viele Tierarztpraxen sind in sozialen Netzwerken?',
    kern:
      '31,7 Prozent der Tierarztpraxen mit Website in Deutschland verlinken dort mindestens ein soziales Netzwerk. In Österreich sind es 39,0 und in der Schweiz 48,1 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Schweiz', wert: 48.1 },
      { name: 'Österreich', wert: 39.0 },
      { name: 'Deutschland', wert: 31.7 },
    ],
    hinweis:
      'Gezählt sind Links zu Facebook, Instagram, YouTube und TikTok. Konten, auf die die Website nicht verweist, fehlen. Bei Ketten führt der Link oft zum Konto der Kette. Für die Schweiz beträgt die statistische Unsicherheit rund 8 Prozentpunkte. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [13],
  },
  {
    id: 'soziale-netzwerke-anzahl',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Wie viele soziale Netzwerke nutzt eine Tierarztpraxis?',
    kern:
      '14,6 Prozent der Tierarztpraxen mit Website in Deutschland verlinken dort ein soziales Netzwerk, 15,1 Prozent zwei und 2,0 Prozent drei oder vier. 68,3 Prozent verlinken keines (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    werte: [
      { name: 'keines', wert: 68.3 },
      { name: 'eines', wert: 14.6 },
      { name: 'zwei', wert: 15.1 },
      { name: 'drei oder vier', wert: 2.0 },
    ],
    hinweis:
      'Gezählt sind Links zu Facebook, Instagram, YouTube und TikTok. Ob das Konto gepflegt wird, haben wir nicht geprüft.',
    quelle: AUSZAEHLUNG,
    felder: [],
  },
  {
    id: 'stellenangebote-praxis-websites',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Wie viele Tierarztpraxen werben auf ihrer Website um Personal?',
    kern:
      '27,6 Prozent der Tierarztpraxen mit Website in Deutschland verlinken dort eine Seite oder einen Abschnitt für Stellenangebote und Bewerbungen. In der Schweiz sind es 27,3 und in Österreich 11,0 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Deutschland', wert: 27.6 },
      { name: 'Schweiz', wert: 27.3 },
      { name: 'Österreich', wert: 11.0 },
    ],
    hinweis:
      'Gezählt sind Links wie „Karriere“ oder „Stellenangebote“. Ob gerade eine Stelle frei ist, haben wir nicht geprüft. Hinweise nur im Text oder als Bild fehlen. Standorte von Ketten zählen mit, wenn sie auf die Stellenseite der Kette verweisen. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [13],
  },
  {
    id: 'facebook-praxen-europa',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Wie viele Tierarztpraxen haben eine Facebook-Seite?',
    kern:
      '43,1 Prozent der befragten Kleintierärzte in Österreich arbeiteten im Frühjahr 2020 in einer Praxis mit aktiver Facebook-Seite. In Dänemark waren es 90,6 und in Großbritannien 88,9 Prozent.',
    land: 'Österreich, Dänemark, Großbritannien',
    befragte: '643 Kleintierärzte: 102 in Österreich, 171 in Dänemark, 370 in Großbritannien',
    zeitraum: 'März bis Mai 2020',
    werte: [
      { name: 'Dänemark', wert: 90.6 },
      { name: 'Großbritannien', wert: 88.9 },
      { name: 'Österreich', wert: 43.1 },
    ],
    hinweis:
      'Befragt wurden Mitglieder tierärztlicher Verbände, 8,5 Prozent der Angeschriebenen füllten den Fragebogen aus. Mehrere Befragte können in derselben Praxis arbeiten.',
    quelle: FACEBOOK_STUDIE,
    felder: [13],
  },
  {
    id: 'beschwerden-online-oesterreich',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Worüber beschweren sich Tierhalter im Internet?',
    kern:
      'Von den Tierärzten in Österreich, die Beschwerden im Netz über sich fanden, nannten 64,1 Prozent die Behandlungskosten als Grund und 12,5 Prozent lange Wartezeiten (2020).',
    land: 'Österreich',
    befragte: '64 Kleintierärzte, die schon Beschwerden im Internet gefunden hatten',
    zeitraum: 'März und April 2020',
    werte: [
      { name: 'Behandlungskosten', wert: 64.1 },
      { name: 'medizinischer Rat', wert: 25.0 },
      { name: 'einzelne Mitarbeiter', wert: 20.3 },
      { name: 'Kommunikation', wert: 18.8 },
      { name: 'Wartezeit', wert: 12.5 },
      { name: 'Umgang mit dem Tier', wert: 9.4 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Die Gruppe ist klein, und berichtet haben die Tierärzte, nicht die Tierhalter. In Dänemark und Großbritannien standen die Kosten ebenfalls vorn, mit 64,3 und 74,0 Prozent.',
    quelle: FACEBOOK_STUDIE,
    felder: [10, 13],
  },
  {
    id: 'marketing-wichtigste-wege',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Welche Werbung ist für Tierarztpraxen am wichtigsten?',
    kern:
      '82 Prozent von 178 befragten Praxismitarbeitern in Nordamerika halten Mundpropaganda für einen der wichtigsten Wege im Praxismarketing, 52 Prozent Online-Bewertungen und 49 Prozent die Website (LifeLearn, 2025).',
    land: 'Nordamerika',
    befragte: '178 Mitarbeiter von Tierarztpraxen, freiwillige Teilnahme',
    zeitraum: 'veröffentlicht im März 2025',
    werte: [
      { name: 'Mundpropaganda', wert: 82 },
      { name: 'Online-Bewertungen', wert: 52 },
      { name: 'eigene Website', wert: 49 },
      { name: 'Suchmaschinenoptimierung', wert: 41 },
      { name: 'Beiträge in sozialen Netzwerken', wert: 33 },
      { name: 'Anzeigen in sozialen Netzwerken', wert: 19 },
      { name: 'E-Mail-Marketing', wert: 15 },
      { name: 'Fernsehwerbung', wert: 5 },
    ],
    hinweis:
      'Auftraggeber ist LifeLearn, ein Anbieter von Websites und Marketing für Tierarztpraxen. Mehrere Antworten waren möglich, hier steht eine Auswahl von acht der 15 Antworten.',
    quelle: LIFELEARN,
    felder: [13],
  },
  {
    id: 'marketing-huerden-ungarn',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Was hindert Tierarztpraxen am Marketing?',
    kern:
      '81,8 Prozent der befragten Kleintierärzte in Ungarn fehlt die Zeit für Marketing. 44,5 Prozent fällt es schwer, gute Inhalte zu erstellen (Januar 2025).',
    land: 'Ungarn',
    befragte: '115 Kleintierärzte, online befragt',
    zeitraum: '9. bis 28. Januar 2025',
    werte: [
      { name: 'fehlende Zeit', wert: 81.8 },
      { name: 'gute Inhalte erstellen', wert: 44.5 },
      { name: 'Werkzeuge nicht bekannt', wert: 34.5 },
    ],
    hinweis:
      'Gelesen haben wir die Zusammenfassung, der Artikel selbst ist auf Ungarisch. Kunden erreichen die Befragten vor allem über Facebook (86,4 Prozent) und die eigene Website (48,2 Prozent).',
    quelle: UNGARN_MARKETING,
    felder: [13],
  },
  {
    id: 'tierhalter-posten-haustier',
    gruppe: 'marketing',
    thema: MARKETING,
    titel: 'Wie viele Tierhalter posten Fotos ihres Haustiers?',
    kern:
      'Rund vier von zehn Hunde- und Katzenhaltern in Deutschland posten regelmäßig oder gelegentlich Fotos oder Videos ihres Tiers in sozialen Medien (Uelzener, 2026).',
    land: 'Deutschland',
    befragte: 'mehr als 1.000 Hunde- und Katzenhalter',
    zeitraum: 'veröffentlicht im Juli 2026',
    werte: [
      { name: 'posten Fotos oder Videos ihres Tiers, rund', wert: 40 },
      { name: 'posten mehr Fotos von sich als vom Tier', wert: 10 },
    ],
    hinweis:
      'Auftraggeber sind die Uelzener Versicherungen, ein Anbieter von Tierversicherungen. Die Mitteilung nennt gerundete Werte. Zeitraum und Methode der Befragung stehen nicht darin.',
    quelle: UELZENER_POSTEN,
    felder: [],
  },
  {
    id: 'fortbildung-online-oesterreich',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Wie viele Fortbildungen für Tierärzte finden online statt?',
    kern:
      '46,6 Prozent der 461 Einträge für 2026 im Fortbildungskalender der Österreichischen Tierärztekammer sind reine Online-Angebote. 2025 waren es 39,0 Prozent, im Pandemiejahr 2021 58,7 Prozent (eigene Auszählung).',
    land: 'Österreich',
    befragte: 'keine Befragung, 3.293 Einträge im Kalender der Österreichischen Tierärztekammer ausgewertet',
    zeitraum: 'Kalenderjahre 2020 bis 2026',
    werte: [
      { name: '2020', wert: 44.9 },
      { name: '2021', wert: 58.7 },
      { name: '2022', wert: 46.5 },
      { name: '2023', wert: 42.2 },
      { name: '2024', wert: 41.0 },
      { name: '2025', wert: 39.0 },
      { name: '2026', wert: 46.6 },
    ],
    hinweis:
      'Zugeordnet nach Ort und Titel des Eintrags. Hybride Termine zählen nicht als online, das sind je Jahr höchstens 2,7 Prozent. Der Kalender enthält auch Angebote aus Deutschland. Er zeigt das Angebot und nicht, wie viele Tierärzte teilnehmen.',
    quelle: AUSZAEHLUNG_OETK,
    felder: [14],
  },
  {
    id: 'fortbildungskalender-2027',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Wie viele der kommenden Fortbildungen sind online?',
    kern:
      '53,2 Prozent der 111 kommenden Termine für Tierärzte bei VetStage sind online, 38,7 Prozent der 111 Einträge für 2027 bei der Österreichischen Tierärztekammer und 16,5 Prozent der 261 Einträge bei der Schweizer GST (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: 'keine Befragung, 483 Einträge in drei Fortbildungskalendern ausgewertet',
    zeitraum: 'Stand 30.12.2026',
    weitereQuellen: [KALENDER_GST, KALENDER_VETSTAGE],
    werte: [
      { name: 'VetStage', wert: 53.2 },
      { name: 'Österreichische Tierärztekammer', wert: 38.7 },
      { name: 'GST (Schweiz)', wert: 16.5 },
    ],
    hinweis:
      'Jeder Kalender hat eigene Aufnahmeregeln, und viele Termine für 2027 fehlen noch. Der Vergleich gilt deshalb für die Kalender und nicht für die Länder. Ein Kurs kann in mehreren Kalendern stehen.',
    quelle: AUSZAEHLUNG_OETK,
    felder: [],
  },
  {
    id: 'internet-beruflich-tieraerzte',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Wofür nutzen Tierärzte das Internet im Beruf?',
    kern:
      '91 Prozent von 200 befragten Tierärzten informieren sich im Beruf online über Krankheitsbilder, mehr als 80 Prozent nutzen Online-Fortbildungen (vetproduction, 2019).',
    land: 'Deutschland',
    befragte: '200 Tierärzte',
    zeitraum: 'veröffentlicht im Juli 2019',
    werte: [
      { name: 'suchen online nach Krankheitsbildern', wert: 91 },
      { name: 'schätzen den schnellen Zugriff', wert: 90 },
      { name: 'nutzen Online-Fortbildung, mindestens', wert: 80 },
      { name: 'wünschen mehr digitale Informationen', wert: 70 },
      { name: 'nutzen regelmäßig Pharma-Websites', wert: 29 },
    ],
    hinweis:
      'Die Befragung stammt von vetproduction, einem Betreiber von Fachportalen für Tierärzte. Wie die Befragten ausgewählt wurden, steht nicht im Bericht. Sie lief vor der Pandemie.',
    quelle: VETPRODUCTION,
    felder: [5, 11],
  },
  {
    id: 'infoquellen-neue-produkte',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Wo erfahren Tierärzte von neuen Produkten?',
    kern:
      '73 Prozent der befragten Tierärzte und TFA in Deutschland informieren sich über Anzeigen in Fachzeitschriften, 44 Prozent im Internet. An erster Stelle steht der Außendienst der Hersteller (infas quo, 2019).',
    land: 'Deutschland',
    befragte: '190 Tierärzte und TFA aus einem Befragungspanel',
    zeitraum: 'August 2019',
    weitereQuellen: [INFAS_QUO_MAFO],
    werte: [
      { name: 'Anzeigen in Fachzeitschriften', wert: 73 },
      { name: 'Suche im Internet', wert: 44 },
    ],
    hinweis:
      'Für den Außendienst nennen die Berichte keine Prozentzahl. Den vollständigen Studienbericht haben wir nicht gelesen, die Werte stammen aus dem Branchendienst Health Relations. Neuere Zahlen haben wir nicht gefunden.',
    quelle: INFAS_QUO,
    felder: [5],
  },
  {
    id: 'fortbildung-nutztier-oesterreich',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Wozu wünschen sich Nutztierärzte mehr Fortbildung?',
    kern:
      '71,5 Prozent der befragten Nutztierärzte in Österreich finden, dass Onlinekurse etwas kosten dürfen, aber weniger als Präsenzveranstaltungen. Mehr als 40 Prozent nutzten Onlinefortbildung schon vor der Pandemie (2020).',
    land: 'Österreich',
    befragte: '151 Nutztierärzte, online befragt',
    zeitraum: 'veröffentlicht im Dezember 2020',
    werte: [
      { name: 'Fruchtbarkeitsstörungen', wert: 76.5 },
      { name: 'Stoffwechselstörungen', wert: 75.7 },
      { name: 'Fütterung', wert: 74.9 },
    ],
    hinweis:
      'Angeschrieben waren 651 Nutztierärzte. Die Befragung lief vor der Corona-Pandemie. Gelesen haben wir die Zusammenfassung, der ganze Artikel ist nur für Abonnenten zugänglich.',
    quelle: NUTZTIER_AT,
    felder: [14],
  },
  {
    id: 'fortbildung-format-grossbritannien',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Welche Form der Fortbildung bevorzugen Praxisteams?',
    kern:
      '47 Prozent der befragten Mitglieder von Praxisteams in Großbritannien lernen am liebsten mit Videos auf Abruf, 22 Prozent mit Texten im Internet (Agilio, 2024).',
    land: 'Großbritannien',
    befragte: '130 Mitglieder von Praxisteams, darunter Tierärzte, Fachkräfte, Empfang und Leitung',
    zeitraum: 'veröffentlicht im Mai 2024',
    werte: [
      { name: 'Video auf Abruf', wert: 47 },
      { name: 'Text im Internet', wert: 22 },
    ],
    hinweis:
      'Auftraggeber ist Agilio, ein Anbieter von Online-Fortbildung. Als Hürde nannten 80 Prozent fehlende Zeit und über 70 Prozent die Kosten. Die übrigen Lernformen nennt die Mitteilung nicht.',
    quelle: AGILIO,
    felder: [14],
  },
  {
    id: 'fortbildung-format-weltweit',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Welche Fortbildung war Tierärzten vor 15 Jahren am liebsten?',
    kern:
      '49,7 Prozent von 6.017 Tierärzten bevorzugten 2010 und 2011 Tages- oder Abendkurse, 23,4 Prozent Kongresse und 8,7 Prozent Onlinekurse (Universität Nottingham, überwiegend Großbritannien).',
    land: 'weltweit, überwiegend Großbritannien',
    befragte: '6.017 Antworten auf diese Frage',
    zeitraum: '2010 und 2011',
    werte: [
      { name: 'Tages- oder Abendkurse', wert: 49.7 },
      { name: 'Kongresse', wert: 23.4 },
      { name: 'Onlinekurse', wert: 8.7 },
    ],
    hinweis:
      'Die Angaben sind 15 Jahre alt und dienen dem Vergleich. Gefragt war nach der ersten Wahl, die übrigen Antworten verteilen sich auf andere Formen. 72,5 Prozent aller Teilnehmer arbeiteten in Großbritannien.',
    quelle: NOTTINGHAM,
    felder: [],
  },
  {
    id: 'fortbildungsstunden-europa',
    gruppe: 'fortbildung',
    thema: FORTBILDUNG,
    titel: 'Wie viele Stunden bilden sich Tierärzte im Jahr fort?',
    kern:
      'Tierärzte in Europa bilden sich nach eigener Angabe im Schnitt 47 Stunden im Jahr fort. 2023 waren es 45 Stunden, 2018 waren es 40 (FVE, Anfang 2026).',
    land: 'Europa',
    befragte: '8.372 Antworten auf diese Frage',
    zeitraum: 'Dezember 2025 bis März 2026',
    werte: [
      { name: 'bis 10 Stunden', wert: 7 },
      { name: '11 bis 20 Stunden', wert: 16 },
      { name: '21 bis 30 Stunden', wert: 15 },
      { name: '31 bis 40 Stunden', wert: 20 },
      { name: '41 bis 50 Stunden', wert: 15 },
      { name: '51 bis 75 Stunden', wert: 8 },
      { name: '76 bis 100 Stunden', wert: 14 },
      { name: 'über 100 Stunden', wert: 5 },
    ],
    hinweis:
      'Die Umfrage ist laut FVE nicht repräsentativ. Wie viel davon online stattfindet, wurde nicht ausgewiesen.',
    quelle: FVE,
    felder: [14],
  },
  {
    id: 'ki-laendervergleich',
    gruppe: 'ki',
    thema: KI,
    titel: 'Wie verbreitet ist KI in Tierarztpraxen im Ländervergleich?',
    kern:
      'Je nach Umfrage nutzen 21 Prozent (Tierärzte in Großbritannien, 2025) bis 83,7 Prozent (Praxisteams in den USA und ' +
      'Kanada, 2026) KI im tiermedizinischen Beruf. In China waren es 71 Prozent (2025).',
    land: 'Großbritannien, USA, Kanada, China',
    befragte: 'China 455, USA (Instinct) 763, USA und Kanada (Digitail) 1.730, Großbritannien nicht genannt',
    zeitraum: 'Mai 2025 bis August 2026',
    werte: [
      { name: 'Großbritannien: Tierärzte, 2025 (BVA)', wert: 21 },
      { name: 'USA: allgemeine Praxen, Ende 2025 (Instinct)', wert: 48 },
      { name: 'China: Praxispersonal, Mitte 2025 (Li und Lai)', wert: 71 },
      { name: 'USA und Kanada: Praxisteams, Mitte 2026 (Digitail und AAHA)', wert: 83.7 },
    ],
    hinweis:
      'Die vier Umfragen fragen verschieden: Instinct zählt Praxen, die anderen zählen Personen. In China wurde auf einem ' +
      'Kongress und über den Berufsverband geworben, was die Zahl erhöhen kann. Instinct und Digitail verkaufen selbst ' +
      'Software mit KI. Werte für Deutschland, Österreich und die Schweiz stehen auf der Seite „KI bei Tierärzten in Europa“.',
    quelle: BVA,
    weitereQuellen: [INSTINCT, CHINA, DIGITAIL],
    felder: [4],
  },
  {
    id: 'ki-anwendungen-usa',
    gruppe: 'ki',
    thema: KI,
    titel: 'Wofür setzen Praxen in den USA KI ein?',
    kern:
      '63 Prozent der US-Praxen mit KI lassen sie Behandlungsdokumentation schreiben, 38 Prozent nutzen sie als Hilfe bei ' +
      'Befunden (Ende 2025).',
    land: 'USA',
    befragte: '763 Beschäftigte aus allgemeinen Tierarztpraxen, Werte für Praxen mit KI',
    zeitraum: 'Ende 2025',
    werte: [
      { name: 'Behandlungsdokumentation schreiben', wert: 63 },
      { name: 'Hilfe bei der Befundung', wert: 38 },
      { name: 'Patientenakten zusammenfassen', wert: 33 },
      { name: 'Chatbots für Termine und Erinnerungen', wert: 11 },
      { name: 'Verwaltung und Abrechnung', wert: 7 },
      { name: 'Lagerverwaltung', wert: 7 },
      { name: 'Vorhersagen aus Daten', wert: 4 },
      { name: 'Individuelle Therapiepläne', wert: 3 },
    ],
    hinweis: 'Mehrfachnennungen. Auftraggeber Instinct Science verkauft selbst KI-Dokumentation für Tierärzte.',
    quelle: INSTINCT,
    felder: [4],
  },
  {
    id: 'ki-anwendungen-china',
    gruppe: 'ki',
    thema: KI,
    titel: 'Wofür nutzen Tierärzte in China KI?',
    kern:
      'In China nennen 50,1 Prozent der befragten Fachleute KI für Diagnose und Behandlung und 44,8 Prozent für Dosierung und ' +
      'Verordnung (2025). Behandlungsakten kommen auf 20,7 Prozent.',
    land: 'China',
    befragte: '455 Fachleute, davon 81,5 Prozent Tierärzte',
    zeitraum: 'Mai bis Juli 2025',
    werte: [
      { name: 'Diagnose und Behandlung', wert: 50.1 },
      { name: 'Dosierung und Verordnung', wert: 44.8 },
      { name: 'Bildgebung und Röntgen', wert: 24.8 },
      { name: 'Behandlungsakten', wert: 20.7 },
    ],
    hinweis:
      'Mehrfachnennungen. Gefragt war, welche Anwendungen man kennt oder nutzt, die tatsächliche Nutzung kann also niedriger sein.',
    quelle: CHINA,
    felder: [],
  },
  {
    id: 'ki-risiken-grossbritannien',
    gruppe: 'ki',
    thema: KI,
    titel: 'Welche Risiken sehen britische Tierärzte bei KI?',
    kern:
      'In Großbritannien nennen 83 Prozent der befragten Tierärzte als Risiko, dass KI-Ergebnisse ohne Zusammenhang gedeutet ' +
      'werden. Fehlenden Datenschutz nennen 25 Prozent (2025).',
    land: 'Großbritannien',
    befragte: 'Tierärzte im Panel „Voice of the Veterinary Profession“ der BVA, Zahl nicht genannt',
    zeitraum: 'veröffentlicht Mai 2025',
    werte: [
      { name: 'Ergebnisse ohne Zusammenhang gedeutet', wert: 83 },
      { name: 'falsch eingesetzt, ohne Nachkontrolle', wert: 82 },
      { name: 'Können der Menschen leidet', wert: 68 },
      { name: 'fehlender Datenschutz', wert: 25 },
    ],
    hinweis: 'Mehrfachnennungen. Gefragt wurden alle Tierärzte im Panel, auch solche ohne eigene KI-Nutzung.',
    quelle: BVA,
    felder: [4],
  },
  {
    id: 'ki-nutzung-nordamerika',
    gruppe: 'ki',
    thema: KI,
    titel: 'Wie viele Tierarztpraxen nutzen KI?',
    kern:
      'In den USA und Kanada nutzten 2026 laut Digitail und AAHA 83,7 Prozent der befragten ' +
      'Praxisbeschäftigten KI, 2024 waren es 39,2 Prozent.',
    land: 'USA und Kanada',
    befragte: '1.730 Beschäftigte aus Tierarztpraxen (2026)',
    zeitraum: '2024 und 2026',
    werte: [
      { name: 'KI-Nutzung 2024', wert: 39.2 },
      { name: 'KI-Nutzung 2026', wert: 83.7 },
    ],
    hinweis:
      'Digitail verkauft selbst Praxissoftware mit KI und steht in dieser Marktübersicht. In beiden ' +
      'Jahren wurden verschiedene Personen befragt. Für Deutschland haben wir keine vergleichbare Umfrage gefunden.',
    quelle: DIGITAIL,
    felder: [],
  },
  {
    id: 'ki-sorgen-nordamerika',
    gruppe: 'ki',
    thema: KI,
    titel: 'Welche Bedenken haben Praxisteams bei KI?',
    kern:
      '67,4 Prozent der 2026 in den USA und Kanada Befragten sorgen sich um die Zuverlässigkeit von KI, ' +
      '20 Prozent um Arbeitsplätze (2024: 37,2 Prozent).',
    land: 'USA und Kanada',
    befragte: '1.730 Beschäftigte aus Tierarztpraxen',
    zeitraum: '2026',
    werte: [
      { name: 'Zuverlässigkeit und Genauigkeit', wert: 67.4 },
      { name: 'Datensicherheit und Datenschutz', wert: 59 },
      { name: 'Fehlende Schulung', wert: 47.1 },
      { name: 'Verlust von Arbeitsplätzen', wert: 20 },
    ],
    hinweis: 'Mehrfachnennungen. Auftraggeber ist mit Digitail ein Softwareanbieter.',
    quelle: DIGITAIL,
    felder: [],
  },
  {
    id: 'ki-einsatz-grossbritannien',
    gruppe: 'ki',
    thema: KI,
    titel: 'Wofür setzen britische Tierärzte KI ein?',
    kern:
      'In Großbritannien nutzten 2025 laut Tierärzteverband BVA 21 Prozent der befragten Tierärzte KI im ' +
      'Beruf, am häufigsten für Röntgenbilder (44 Prozent).',
    land: 'Großbritannien',
    befragte: 'Tierärzte im Panel „Voice of the Veterinary Profession“ der BVA, Zahl im Bericht nicht genannt',
    zeitraum: 'veröffentlicht Mai 2025',
    werte: [
      { name: 'Röntgen: Diagnose und Befund', wert: 44 },
      { name: 'Labor: Diagnose und Befund', wert: 27 },
      { name: 'Kommunikation mit Tierhaltern', wert: 11 },
      { name: 'Verwaltung', wert: 7 },
    ],
    hinweis:
      'Die Mitteilung sagt nicht eindeutig, ob sich die vier Werte auf alle Befragten oder nur auf die KI-Nutzer beziehen.',
    quelle: BVA,
    felder: [],
  },
  {
    id: 'telemedizin-oesterreich',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Wie viele Tierhalter in Österreich haben Telemedizin genutzt?',
    kern:
      'In Österreich hatten 12,7 Prozent der Hundehalter und 7,2 Prozent der Katzenhalter schon einmal tierärztlichen Rat per Telemedizin eingeholt (März 2022).',
    land: 'Österreich, Dänemark, Großbritannien',
    befragte: '2.086 Hunde- und Katzenhalter, davon 787 in Österreich, 622 in Dänemark und 677 in Großbritannien',
    zeitraum: 'März 2022',
    skala: 50,
    werte: [
      { name: 'Großbritannien, Hund', wert: 16.8 },
      { name: 'Österreich, Hund', wert: 12.7 },
      { name: 'Österreich, Katze', wert: 7.2 },
      { name: 'Großbritannien, Katze', wert: 7.2 },
      { name: 'Dänemark, Hund', wert: 5.7 },
      { name: 'Dänemark, Katze', wert: 4.3 },
    ],
    hinweis:
      'Befragt wurden Mitglieder von Online-Panels. Gemeint waren kostenpflichtige Beratungen aus der Ferne, also auch per Telefon. Die Balken enden bei 50 Prozent.',
    quelle: SPRINGER,
    felder: [7],
  },
  {
    id: 'telemedizin-bereitschaft-oesterreich',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Würden Tierhalter statt in die Praxis zu gehen eine Telemedizin-Beratung nehmen?',
    kern:
      'Von den Hundehaltern in Österreich ohne Telemedizin-Erfahrung würden 26,9 Prozent ein solches Angebot ihrer Praxis statt eines Besuchs annehmen, von den Katzenhaltern 28,7 Prozent (März 2022).',
    land: 'Österreich',
    befragte: '706 Hunde- und Katzenhalter, die Telemedizin noch nicht genutzt hatten',
    zeitraum: 'März 2022',
    werte: [
      { name: 'Hund: ja', wert: 26.9 },
      { name: 'Hund: nein', wert: 45.5 },
      { name: 'Hund: weiß nicht', wert: 27.6 },
      { name: 'Katze: ja', wert: 28.7 },
      { name: 'Katze: nein', wert: 49.6 },
      { name: 'Katze: weiß nicht', wert: 21.7 },
    ],
    hinweis:
      'Gefragt wurde nach einer Beratung anstelle des Praxisbesuchs. Zu Telemedizin als Ergänzung sagt die Zahl nichts.',
    quelle: SPRINGER,
    felder: [8],
  },
  {
    id: 'telemedizin-meinung-oesterreich',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Was denken Tierhalter in Österreich über Telemedizin?',
    kern:
      '65 Prozent der Hunde- und Katzenhalter in Österreich finden, dass Telemedizin weniger kosten sollte als ein normaler Termin. 62,5 Prozent halten sie für Nachkontrollen für nützlich (März 2022).',
    land: 'Österreich',
    befragte: '800 Hunde- und Katzenhalter',
    zeitraum: 'März 2022',
    werte: [
      { name: 'sollte weniger kosten als ein normaler Termin', wert: 65 },
      { name: 'hilft zu entscheiden, ob das Tier in die Praxis muss', wert: 63.4 },
      { name: 'nützlich für Nachkontrollen', wert: 62.5 },
      { name: 'gut in Notfällen', wert: 62.2 },
      { name: 'erspart dem Tier eine stressige Fahrt', wert: 60.4 },
      { name: 'Gefahr, dass etwas übersehen wird', wert: 59.8 },
      { name: 'besserer Zugang zu Spezialisten', wert: 58.3 },
      { name: 'bequemer als der Besuch vor Ort', wert: 35.9 },
      { name: 'schwächt die Bindung zur Praxis', wert: 34.8 },
    ],
    hinweis:
      'Anteil der Befragten, die der Aussage zustimmen. Bei der Bindung sind die Halter geteilter Meinung: 34,1 Prozent meinen, Telemedizin stärke sie.',
    quelle: SPRINGER,
    felder: [],
  },
  {
    id: 'telemedizin-ungarn-angebot',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Wie oft bieten Tierärzte Online-Beratung an?',
    kern:
      'In Ungarn bieten 53,4 Prozent von 204 befragten Tierärzten zumindest gelegentlich Leistungen online an, 9,8 Prozent täglich (Frühjahr 2025).',
    land: 'Ungarn',
    befragte: '204 Tierärzte',
    zeitraum: '25. April bis 30. Juni 2025',
    werte: [
      { name: 'täglich', wert: 9.8 },
      { name: 'wöchentlich', wert: 14.7 },
      { name: 'monatlich', wert: 6.9 },
      { name: 'selten', wert: 22.1 },
      { name: 'gar nicht', wert: 46.6 },
    ],
    hinweis:
      'Geworben wurde in Facebook-Gruppen und über eine Mailingliste, die Umfrage ist nicht repräsentativ. Als online zählen auch E-Mail und Telefon. Die Anteile je Häufigkeit haben wir aus den Fallzahlen der Studie berechnet.',
    quelle: UNGARN,
    felder: [8],
  },
  {
    id: 'telemedizin-ungarn-huerden',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Warum bieten Tierärzte keine Telemedizin an?',
    kern:
      'Von den Tierärzten in Ungarn ohne Online-Angebot nennen 66,3 Prozent fehlende Kapazität als Grund, 33,7 Prozent fachliche Bedenken und 28,4 Prozent rechtliche Hürden (Frühjahr 2025).',
    land: 'Ungarn',
    befragte: '95 Tierärzte ohne Online-Angebot',
    zeitraum: '25. April bis 30. Juni 2025',
    werte: [
      { name: 'fehlende Kapazität', wert: 66.3 },
      { name: 'fachliche Bedenken', wert: 33.7 },
      { name: 'rechtliche Hürden', wert: 28.4 },
      { name: 'technische Probleme', wert: 20 },
      { name: 'Sorge vor Kritik aus dem Beruf', wert: 18.9 },
      { name: 'fehlendes Vertrauen der Tierhalter', wert: 8.4 },
    ],
    hinweis:
      'Kleine, nicht repräsentative Stichprobe. Mehrere Antworten waren möglich.',
    quelle: UNGARN,
    felder: [],
  },
  {
    id: 'videosprechstunden-arztpraxen',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Wie viele Videosprechstunden gibt es beim Arzt in Deutschland?',
    kern:
      'Arztpraxen in Deutschland haben 2025 rund 3,24 Millionen Videosprechstunden mit den gesetzlichen Kassen abgerechnet, 17,9 Prozent mehr als 2024.',
    land: 'Deutschland',
    befragte: 'keine Befragung, Abrechnungsdaten der Kassenärztlichen Vereinigungen',
    zeitraum: '2021 bis 2025',
    einheit: 'videosprechstunden',
    werte: [
      { name: '2021', wert: 3524197 },
      { name: '2022', wert: 2679452 },
      { name: '2023', wert: 2200909 },
      { name: '2024', wert: 2749734 },
      { name: '2025', wert: 3243270 },
    ],
    hinweis:
      'Die Zahlen gelten für die Humanmedizin. Für Tierarztpraxen haben wir keine vergleichbare Statistik gefunden.',
    quelle: ZI,
    felder: [7],
  },
  {
    id: 'telemedizin-recht-tieraerzte',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Wie sehen Tierärzte in Deutschland die Regeln zur Telemedizin?',
    kern:
      '93,5 Prozent von 169 befragten Tierärzten in Deutschland fanden Telemedizin im Berufsrecht nicht ' +
      'ausreichend geregelt (TiHo Hannover, 2023).',
    land: 'Deutschland',
    befragte: '169 Tierärzte mit vollständig ausgefülltem Fragebogen',
    zeitraum: 'veröffentlicht 2023',
    werte: [
      { name: 'Telemedizin im Berufsrecht unzureichend geregelt', wert: 93.5 },
      { name: 'Fühlen sich nicht ausreichend informiert', wert: 77.5 },
      { name: 'Kannten die Leitlinie der Bundestierärztekammer nicht', wert: 72.2 },
    ],
    hinweis:
      'Keine repräsentative Stichprobe. Die Leitlinie war zum Zeitpunkt der Befragung erst einen Monat alt.',
    quelle: BECKER,
    felder: [8],
  },
  {
    id: 'praxis-anmeldeformulare',
    gruppe: 'websites',
    thema: KOMMUNIKATION,
    titel: 'Wie viele Tierarztpraxen bieten eine digitale Anmeldung an?',
    kern:
      'Mindestens 5,8 Prozent der Tierarztpraxen mit Website in Deutschland bieten dort eine digitale Anmeldung für neue Kunden oder Patienten an: 120 von 2.062. Weitere 5,1 Prozent stellen ein Formular als Datei bereit (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29. und 30.12.2026',
    werte: [
      { name: 'digital ausfüllen', wert: 5.8 },
      { name: 'Formular als Datei', wert: 5.1 },
      { name: 'nicht eindeutig', wert: 1.1 },
      { name: 'nichts gefunden', wert: 88 },
    ],
    hinweis:
      'Der Wert ist eine Untergrenze: Gezählt sind Formulare, die von der Startseite oder einer Terminseite verlinkt sind, und bekannte Anmeldesysteme. Links, die eine Praxis erst nach der Terminbuchung verschickt, sieht die Auszählung nicht. Der Herausgeber ist an Petleo beteiligt, einem der erkannten Systeme.',
    quelle: AUSZAEHLUNG_FORMULARE,
    felder: [3],
  },
  {
    id: 'digitale-wuensche-tierhalter',
    gruppe: 'tierhalter',
    thema: KOMMUNIKATION,
    titel: 'Welche digitalen Angebote ihrer Praxis sind Tierhaltern wichtig?',
    kern:
      '75 Prozent von 1.000 befragten Tierhaltern in Nordamerika finden es wichtig, Formulare vor dem Termin auf jedem Gerät ausfüllen zu können. Bei Erinnerungen an Termine und Impfungen sind es 87 Prozent (PetDesk, 2025).',
    land: 'Nordamerika',
    befragte: '1.000 Tierhalter in Nordamerika',
    zeitraum: 'veröffentlicht im April 2025',
    werte: [
      { name: 'Erinnerung an Termin und Impfung', wert: 87 },
      { name: 'Zugriff auf die Tierakte', wert: 83 },
      { name: 'jederzeit Termine buchen', wert: 78 },
      { name: 'Textnachricht oder Chat', wert: 77 },
      { name: 'Formulare vorab ausfüllen', wert: 75 },
      { name: 'mobil bezahlen', wert: 66 },
    ],
    hinweis:
      'Auftraggeber ist PetDesk, ein Anbieter von Software für die Kommunikation mit Tierhaltern. Der genaue Zeitraum der Befragung steht nicht im Text.',
    quelle: PETDESK,
    felder: [3],
  },
  {
    id: 'digitale-nutzung-tierhalter',
    gruppe: 'tierhalter',
    thema: KOMMUNIKATION,
    titel: 'Was haben Tierhalter davon schon genutzt?',
    kern:
      '38 Prozent von 1.000 befragten Tierhaltern in Nordamerika haben ihrer Praxis schon per Textnachricht oder Chat geschrieben. 42 Prozent bekommen nach eigener Angabe keine Erinnerungen (PetDesk, 2025).',
    land: 'Nordamerika',
    befragte: '1.000 Tierhalter in Nordamerika',
    zeitraum: 'veröffentlicht im April 2025',
    werte: [
      { name: 'Termin am Mobilgerät gebucht', wert: 51 },
      { name: 'per Textnachricht oder Chat', wert: 38 },
      { name: 'Tierakte abgerufen oder geteilt', wert: 36 },
    ],
    hinweis:
      'Auftraggeber ist PetDesk, ein Anbieter von Software für die Kommunikation mit Tierhaltern. Die Umfrage zeigt nicht, ob die Praxen den Weg gar nicht anbieten oder die Halter ihn nicht nutzen.',
    quelle: PETDESK,
    felder: [],
  },
  {
    id: 'terminerinnerung-wunsch',
    gruppe: 'tierhalter',
    thema: KOMMUNIKATION,
    titel: 'Wie möchten Tierhalter an Termine erinnert werden?',
    kern:
      '51,5 Prozent von 1.021 befragten Tierhaltern in den USA möchten Terminbestätigungen als Textnachricht bekommen, 14,6 Prozent per E-Mail (Colorado State University, Oktober 2018).',
    land: 'USA',
    befragte: '1.021 Hunde- und Katzenhalter, online befragt, deren Tier schon einmal mindestens vier Stunden stationär in der Praxis war',
    zeitraum: '9. bis 29. Oktober 2018',
    werte: [
      { name: 'Textnachricht', wert: 51.5 },
      { name: 'Telefonnachricht privat', wert: 29.4 },
      { name: 'E-Mail', wert: 14.6 },
      { name: 'keine Bestätigung', wert: 2.3 },
      { name: 'Telefonnachricht bei der Arbeit', wert: 1.3 },
      { name: 'Brief', wert: 1 },
    ],
    hinweis:
      'Die Befragten kamen über die Plattform Amazon Mechanical Turk und stehen laut Studie nicht für alle Tierhalter in den USA. Messenger wie WhatsApp kommen in den Antworten nicht vor.',
    quelle: KOGAN,
    felder: [],
  },
  {
    id: 'terminerinnerung-heute',
    gruppe: 'tierhalter',
    thema: KOMMUNIKATION,
    titel: 'Wie werden Tierhalter an Termine erinnert?',
    kern:
      '56,5 Prozent von 1.031 befragten Tierhaltern in den USA bekamen Terminbestätigungen per Telefonnachricht, 25,2 Prozent als Textnachricht (Colorado State University, Oktober 2018).',
    land: 'USA',
    befragte: '1.031 Hunde- und Katzenhalter, online befragt, deren Tier schon einmal mindestens vier Stunden stationär in der Praxis war',
    zeitraum: '9. bis 29. Oktober 2018',
    werte: [
      { name: 'Telefonnachricht privat', wert: 56.5 },
      { name: 'Textnachricht', wert: 25.2 },
      { name: 'E-Mail', wert: 23 },
      { name: 'keine Bestätigung', wert: 13.9 },
      { name: 'Brief', wert: 6.1 },
      { name: 'Telefonnachricht bei der Arbeit', wert: 3 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Die Umfrage ist von 2018, seither dürften mehr Praxen Textnachrichten verschicken.',
    quelle: KOGAN,
    felder: [],
  },
  {
    id: 'technik-praxen-usa',
    gruppe: 'software',
    thema: KOMMUNIKATION,
    titel: 'Welche Software nutzen Tierarztpraxen in den USA?',
    kern:
      '59,9 Prozent der befragten Tierarztpraxen in den USA nutzen Kommunikationssoftware, die direkt mit der Praxissoftware verbunden ist, etwa für Terminerinnerungen (AVMA, 2024).',
    land: 'USA',
    befragte: '524 Tierarztpraxen, Angaben der Inhaber, 93,9 Prozent unabhängig geführt',
    zeitraum: '2024',
    werte: [
      { name: 'Praxissoftware', wert: 76.5 },
      { name: 'elektronische Patientenakte', wert: 66.8 },
      { name: 'Online-Apotheke', wert: 64.1 },
      { name: 'Kommunikation mit Anbindung', wert: 59.9 },
      { name: 'digitale Lagerverwaltung', wert: 43.5 },
      { name: 'Online-Terminbuchung', wert: 33.4 },
      { name: 'Telemedizin', wert: 29.2 },
    ],
    hinweis:
      'Die Zahlen beschreiben laut Verband die befragten Praxen und nicht alle Praxen in den USA. 8,8 Prozent der angeschriebenen Inhaber haben geantwortet.',
    quelle: AVMA_BERICHT,
    felder: [3, 6],
  },
  {
    id: 'erinnerung-wirkung-arzt',
    gruppe: 'termine',
    thema: KOMMUNIKATION,
    titel: 'Wie stark wirken Terminerinnerungen?',
    kern:
      'Beim Arzt erschienen 78,6 Prozent der Patienten zum Termin, wenn sie eine Erinnerung aufs Handy bekamen, ohne Erinnerung waren es 67,8 Prozent (Cochrane, 2013, Humanmedizin).',
    land: 'mehrere Länder',
    befragte: 'keine Befragung, Auswertung von acht kontrollierten Studien aus der Humanmedizin',
    zeitraum: 'Studien bis August 2012',
    werte: [
      { name: 'ohne Erinnerung', wert: 67.8 },
      { name: 'Textnachricht aufs Handy', wert: 78.6 },
      { name: 'Anruf', wert: 80.3 },
    ],
    hinweis:
      'Die Studien stammen aus der Humanmedizin, Tierarztpraxen waren nicht dabei. Die Autoren stufen die Belege als niedrig bis mittel verlässlich ein.',
    quelle: COCHRANE,
    felder: [],
  },
  {
    id: 'digitaler-kontakt-tierhalter',
    gruppe: 'tierhalter',
    thema: KOMMUNIKATION,
    titel: 'Wie viele Tierhalter kontaktieren ihre Praxis digital?',
    kern:
      '48,8 Prozent von 404 befragten Tierhaltern in Deutschland haben ihre Praxis schon digital ' +
      'kontaktiert, Terminbuchungen nicht mitgezählt (TiHo Hannover, 2023/24).',
    land: 'Deutschland',
    befragte: TIERHALTER,
    zeitraum: TIERHALTER_ZEIT,
    werte: [
      { name: 'Alle Befragten', wert: 48.8 },
      { name: 'Auf Papier in der Praxis befragt', wert: 66 },
      { name: 'Online befragt', wert: 30 },
    ],
    hinweis:
      'Keine repräsentative Stichprobe. Die Werte beider Gruppen liegen weit auseinander, das Ergebnis hängt also stark davon ab, ' +
      'wen man fragt.',
    quelle: KARSCH,
    felder: [9],
  },
  {
    id: 'zahlungsbereitschaft-telemedizin',
    gruppe: 'tierhalter',
    thema: TELEMEDIZIN,
    titel: 'Würden Tierhalter für Telemedizin bezahlen?',
    kern:
      '93,4 Prozent der befragten Tierhalter in Deutschland würden für eine Videosprechstunde bezahlen, ' +
      '67,1 Prozent für eine Beratung am Telefon (TiHo Hannover, 2023/24).',
    land: 'Deutschland',
    befragte: TIERHALTER,
    zeitraum: TIERHALTER_ZEIT,
    werte: [
      { name: 'Videosprechstunde', wert: 93.4 },
      { name: 'Beratung am Telefon', wert: 67.1 },
    ],
    hinweis:
      'Abgefragt wurde die Bereitschaft, nicht das tatsächliche Verhalten. Die Autorinnen und Autoren nennen die Abfrage selbst ' +
      'einen ersten Überblick und kein geprüftes ökonomisches Maß.',
    quelle: KARSCH,
    felder: [7, 8],
  },
  {
    id: 'vorteile-nachteile-telemedizin',
    gruppe: 'tierhalter',
    thema: TELEMEDIZIN,
    titel: 'Was spricht für Tierhalter für und gegen Telemedizin?',
    kern:
      '79 Prozent der befragten Tierhalter in Deutschland sehen weniger Stress für das Tier als Vorteil der ' +
      'Telemedizin, 89,9 Prozent die fehlende körperliche Untersuchung als Nachteil (TiHo Hannover, 2023/24).',
    land: 'Deutschland',
    befragte: TIERHALTER,
    zeitraum: TIERHALTER_ZEIT,
    werte: [
      { name: 'Nachteil: keine körperliche Untersuchung', wert: 89.9 },
      { name: 'Vorteil: weniger Stress für das Tier', wert: 79 },
      { name: 'Vorteil: bequem von zu Hause', wert: 56 },
      { name: 'Vorteil: kein Transport', wert: 51 },
    ],
    hinweis: 'Mehrfachnennungen, keine repräsentative Stichprobe.',
    quelle: KARSCH,
    felder: [7],
  },
  {
    id: 'praxis-karteneintraege',
    gruppe: 'websites',
    thema: SUCHE,
    titel: 'Wie vollständig sind Tierarztpraxen in OpenStreetMap eingetragen?',
    kern:
      'Bei 50,6 Prozent der 5.353 Tierarztpraxen in Deutschland, die in der freien Karte OpenStreetMap stehen, sind Öffnungszeiten hinterlegt. Eine Telefonnummer haben 52,8 Prozent der Einträge, eine Website 49,1 Prozent (Dezember 2026).',
    land: 'Deutschland',
    befragte: 'keine Befragung, 5.353 Einträge von Tierarztpraxen in OpenStreetMap ausgewertet',
    zeitraum: '29.12.2026',
    werte: [
      { name: 'Name', wert: 91.8 },
      { name: 'Straße oder Ort', wert: 66.7 },
      { name: 'Telefonnummer', wert: 52.8 },
      { name: 'Öffnungszeiten', wert: 50.6 },
      { name: 'Website', wert: 49.1 },
      { name: 'Angabe für Rollstuhlfahrer', wert: 22.5 },
      { name: 'E-Mail', wert: 19.3 },
    ],
    hinweis:
      'Aus 5.438 Einträgen sind Tierheilpraktiker, Physiotherapie, Tierheime und Ähnliches herausgerechnet, es bleiben 5.353. Die Karte pflegen Freiwillige, jeder kann Angaben ergänzen. Geprüft ist, ob eine Angabe da ist, und nicht, ob sie stimmt. Über Einträge bei Google sagen die Zahlen nichts.',
    quelle: AUSZAEHLUNG,
    felder: [10],
  },
  {
    id: 'praxis-ki-crawler',
    gruppe: 'websites',
    thema: SUCHE,
    titel: 'Wie viele Praxis-Websites sperren die Crawler von KI-Diensten aus?',
    kern:
      '1,0 Prozent der Tierarztpraxen mit Website in Deutschland sperren in ihrer robots.txt mindestens einen Crawler von KI-Diensten aus: 21 von 2.046. Den Crawler für die Suche in ChatGPT sperren 2 (Dezember 2026).',
    land: 'Deutschland',
    befragte: 'keine Befragung, robots.txt von 2.046 Praxis-Websites automatisch ausgewertet',
    zeitraum: '30.12.2026',
    skala: 5,
    werte: [
      { name: 'GPTBot (OpenAI, Training)', wert: 1.0 },
      { name: 'Google-Extended (Google, KI)', wert: 0.5 },
      { name: 'CCBot (Common Crawl)', wert: 0.5 },
      { name: 'ClaudeBot (Anthropic, Training)', wert: 0.4 },
      { name: 'OAI-SearchBot (Suche in ChatGPT)', wert: 0.1 },
      { name: 'PerplexityBot (Perplexity)', wert: 0.1 },
      { name: 'Googlebot (Google-Suche)', wert: 0 },
    ],
    hinweis:
      'Geprüft ist nur die Datei robots.txt. Sperren durch Firewall oder Hoster sieht die Auszählung nicht. Mehrere Websites nutzen wortgleiche Vorlagen, die Sperre ist dort also vermutlich nicht einzeln entschieden.',
    quelle: AUSZAEHLUNG_CRAWLER,
    felder: [1, 4],
  },
  {
    id: 'lokale-suche-wege',
    gruppe: 'tierhalter',
    thema: SUCHE,
    titel: 'Womit suchen Menschen in Deutschland nach Betrieben in ihrer Nähe?',
    kern:
      '77 Prozent der Befragten in Deutschland suchen Betriebe in ihrer Nähe über Suchmaschinen, 41 Prozent über KI-Werkzeuge und 39 Prozent über soziale Netzwerke (Yext, 2026).',
    land: 'Deutschland',
    befragte: 'Verbraucher, Zahl der Befragten in Deutschland nicht genannt',
    zeitraum: 'veröffentlicht im August 2026',
    werte: [
      { name: 'Suchmaschine', wert: 77 },
      { name: 'KI-Werkzeug', wert: 41 },
      { name: 'soziales Netzwerk', wert: 39 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Auftraggeber ist Yext, ein Anbieter von Software für Firmeneinträge. Gelesen haben wir den Bericht bei t3n, den Originalbericht gibt es nur gegen Anmeldung. Gefragt war nach Betrieben aller Art, nicht nach Tierarztpraxen.',
    quelle: YEXT,
    felder: [1],
  },
  {
    id: 'ki-statt-suchmaschine',
    gruppe: 'tierhalter',
    thema: SUCHE,
    titel: 'Wie viele Menschen fragen eine KI statt einer Suchmaschine?',
    kern:
      '50 Prozent der Internetnutzer in Deutschland verwenden zumindest manchmal einen KI-Chat statt einer Suchmaschine, 47 Prozent suchen nur mit der Suchmaschine (Bitkom, 2025).',
    land: 'Deutschland',
    befragte: '1.030 Internetnutzer ab 16 Jahren, telefonisch befragt',
    zeitraum: 'KW 39 bis 43 2025',
    werte: [
      { name: 'nur Suchmaschine', wert: 47 },
      { name: 'überwiegend Suchmaschine', wert: 25 },
      { name: 'etwa gleich häufig', wert: 13 },
      { name: 'überwiegend KI', wert: 7 },
      { name: 'nur KI', wert: 5 },
    ],
    hinweis:
      'Repräsentative Umfrage. Gefragt war nach der Suche nach Informationen allgemein, nicht nach Tieren oder Tierarztpraxen.',
    quelle: BITKOM_SUCHE,
    felder: [10],
  },
  {
    id: 'gesundheitssuche-internet',
    gruppe: 'tierhalter',
    thema: SUCHE,
    titel: 'Wie oft suchen Menschen online nach Gesundheitsthemen?',
    kern:
      '80 Prozent der Menschen in Deutschland suchen bei Symptomen und Gesundheitsfragen im Internet. 70 Prozent von ihnen fragen dabei auch einen KI-Chatbot (Bitkom, 2026, Humanmedizin).',
    land: 'Deutschland',
    befragte: '1.132 Personen ab 16 Jahren, telefonisch befragt',
    zeitraum: 'KW 35 bis 39 2026',
    werte: [
      { name: 'häufig', wert: 27 },
      { name: 'manchmal', wert: 39 },
      { name: 'selten', wert: 14 },
      { name: 'noch nie', wert: 17 },
      { name: 'keine Angabe', wert: 3 },
    ],
    hinweis:
      'Repräsentative Umfrage zur eigenen Gesundheit, nicht zu der von Tieren.',
    quelle: BITKOM_GESUNDHEIT,
    felder: [],
  },
  {
    id: 'arztbewertungen-lesen',
    gruppe: 'tierhalter',
    thema: SUCHE,
    titel: 'Wer liest Online-Bewertungen vor der Arztwahl?',
    kern:
      '55 Prozent der Internetnutzer in Deutschland lesen zumindest hin und wieder Online-Bewertungen, bevor sie eine Arztpraxis, Klinik oder andere medizinische Einrichtung auswählen (Bitkom, 2023, Humanmedizin).',
    land: 'Deutschland',
    befragte: '1.144 Personen ab 16 Jahren, telefonisch befragt',
    zeitraum: 'veröffentlicht im Februar 2023',
    werte: [
      { name: 'Arztpraxis', wert: 34 },
      { name: 'Krankenhaus', wert: 34 },
      { name: 'Physiotherapie, Heilpraktiker und andere', wert: 22 },
      { name: 'Reha-Klinik', wert: 17 },
      { name: 'Pflegeeinrichtung', wert: 13 },
    ],
    hinweis:
      'Repräsentative Umfrage. Mehrere Antworten waren möglich. 42 Prozent der Internetnutzer vertrauen solchen Bewertungen nach eigener Angabe grundsätzlich nicht. Tierarztpraxen kamen nicht vor.',
    quelle: BITKOM_BEWERTUNG,
    felder: [],
  },
  {
    id: 'erste-anlaufstelle-tierhalter',
    gruppe: 'tierhalter',
    thema: SUCHE,
    titel: 'Wen fragen Tierhalter zuerst, wenn ihr Tier krank wirkt?',
    kern:
      'In Deutschland wenden sich 61 Prozent der Hunde- und Katzenhalter bei Krankheitssymptomen zuerst an eine Tierarztpraxis. ' +
      '22 Prozent suchen zuerst im Internet, 6 Prozent fragen zuerst ein KI-Werkzeug wie ChatGPT (2026).',
    land: 'Deutschland',
    befragte: 'mehr als 1.000 Hunde- und Katzenhalter',
    zeitraum: 'veröffentlicht im Oktober 2026',
    werte: [
      { name: 'Tierarztpraxis', wert: 61 },
      { name: 'Internetsuche', wert: 22 },
      { name: 'KI-Werkzeug wie ChatGPT', wert: 6 },
    ],
    hinweis:
      'Die übrigen Antworten nennt die Mitteilung nicht. Auftraggeber ist ein Tierversicherer. Wie die Befragten ausgewählt ' +
      'wurden, steht nicht dabei.',
    quelle: UELZENER,
    felder: [7],
  },
  {
    id: 'ki-vertrauen-tierhalter',
    gruppe: 'tierhalter',
    thema: SUCHE,
    titel: 'Wie sehr vertrauen Tierhalter der KI bei der Gesundheit ihres Tieres?',
    kern:
      'In Deutschland vertrauen 66 Prozent der Hunde- und Katzenhalter Auskünften von KI-Werkzeugen zur Gesundheit ihres Tieres ' +
      'eher wenig oder gar nicht (2026).',
    land: 'Deutschland',
    befragte: 'mehr als 1.000 Hunde- und Katzenhalter',
    zeitraum: 'veröffentlicht im Oktober 2026',
    werte: [
      { name: 'sehr stark', wert: 5 },
      { name: 'eher stark', wert: 29 },
      { name: 'eher wenig', wert: 46 },
      { name: 'gar nicht', wert: 20 },
    ],
    hinweis: 'Gefragt waren Tierhalter und ihre eigene Nutzung. Über KI in der Praxis sagt die Frage nichts. Auftraggeber ist ein Tierversicherer.',
    quelle: UELZENER,
    felder: [4],
  },
  {
    id: 'praxiswahl-gruende',
    gruppe: 'tierhalter',
    thema: PRAXISWAHL,
    titel: 'Wonach wählen Tierhalter ihre Tierarztpraxis aus?',
    kern:
      '68 Prozent der Tierhalter in Großbritannien achten bei der Wahl der Tierarztpraxis auf die Lage, 44 Prozent auf Empfehlungen und 19 Prozent auf Online-Bewertungen (2024).',
    land: 'Großbritannien',
    befragte: `${CMA_BEFRAGTE}. Die Frage ging an alle, die seit weniger als zehn Jahren bei ihrer Praxis sind`,
    zeitraum: 'Ende 2024',
    werte: [
      { name: 'Lage', wert: 68 },
      { name: 'Empfehlung', wert: 44 },
      { name: 'Eindruck von Praxis, Team oder Website', wert: 29 },
      { name: 'freie Termine', wert: 28 },
      { name: 'Leistungen', wert: 26 },
      { name: 'Öffnungszeiten', wert: 26 },
      { name: 'Preise', wert: 25 },
      { name: 'Parkplatz und Anfahrt', wert: 25 },
      { name: 'Eigentümer der Praxis', wert: 21 },
      { name: 'Online-Bewertungen', wert: 19 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Die Behörde hat zufällig ausgewählte Haushalte angeschrieben. Sie hält für möglich, dass Halter mit Tierversicherung zu stark vertreten sind.',
    quelle: CMA,
    felder: [10],
  },
  {
    id: 'praxiswahl-weg',
    gruppe: 'tierhalter',
    thema: PRAXISWAHL,
    titel: 'Wie sind Tierhalter auf ihre Praxis gekommen?',
    kern:
      '49 Prozent der Tierhalter in Großbritannien und Australien kamen über eine Empfehlung zu ihrer Praxis, 26 Prozent über eine Suchmaschine und 6 Prozent über einen KI-Chatbot (Oktober 2025).',
    land: 'Großbritannien und Australien',
    befragte: VETSTORIA_BEFRAGTE,
    zeitraum: 'Oktober 2025',
    werte: [
      { name: 'Empfehlung', wert: 49 },
      { name: 'Online-Bewertungen', wert: 31 },
      { name: 'Suchmaschine', wert: 26 },
      { name: 'im Vorbeigehen gesehen', wert: 21 },
      { name: 'einzige Praxis in der Gegend', wert: 18 },
      { name: 'soziale Netzwerke', wert: 16 },
      { name: 'KI-Chatbot', wert: 6 },
    ],
    hinweis:
      'Auftraggeber ist Vetstoria, ein Anbieter von Online-Buchung und Websites für Tierarztpraxen. Mehrere Antworten waren möglich.',
    quelle: VETSTORIA,
    felder: [1],
  },
  {
    id: 'bewertungen-nach-alter',
    gruppe: 'tierhalter',
    thema: PRAXISWAHL,
    titel: 'Wer liest Online-Bewertungen vor der Wahl einer Tierarztpraxis?',
    kern:
      '88 Prozent der Tierhalter unter 35 Jahren in Großbritannien und Australien lesen vor der Wahl einer Praxis immer oder meistens Online-Bewertungen. Ab 55 Jahren sind es 54 Prozent (Oktober 2025).',
    land: 'Großbritannien und Australien',
    befragte: VETSTORIA_BEFRAGTE,
    zeitraum: 'Oktober 2025',
    werte: [
      { name: '18 bis 34 Jahre', wert: 88 },
      { name: '35 bis 54 Jahre', wert: 75 },
      { name: 'ab 55 Jahren', wert: 54 },
    ],
    hinweis:
      'Auftraggeber ist Vetstoria, ein Anbieter von Online-Buchung und Websites für Tierarztpraxen. Die Werte fassen die Antworten „immer“ und „meistens“ zusammen.',
    quelle: VETSTORIA,
    felder: [],
  },
  {
    id: 'website-verlassen',
    gruppe: 'websites',
    thema: PRAXISWAHL,
    titel: 'Warum verlassen Tierhalter die Website einer Praxis?',
    kern:
      '48 Prozent der Tierhalter in Großbritannien und Australien würden eine Praxis-Website verlassen, weil Angaben wie Öffnungszeiten oder Leistungen fehlen (Oktober 2025).',
    land: 'Großbritannien und Australien',
    befragte: VETSTORIA_BEFRAGTE,
    zeitraum: 'Oktober 2025',
    werte: [
      { name: 'gesuchte Angaben nicht gefunden', wert: 48 },
      { name: 'Angaben wirken veraltet', wert: 41 },
      { name: 'Seite lädt nicht richtig', wert: 39 },
      { name: 'keine Online-Buchung', wert: 38 },
      { name: 'Team nicht vorgestellt', wert: 30 },
      { name: 'schlecht auf dem Handy', wert: 28 },
      { name: 'Links oder Knöpfe defekt', wert: 28 },
    ],
    hinweis:
      'Auftraggeber ist Vetstoria, ein Anbieter von Online-Buchung und Websites für Tierarztpraxen. Mehrere Antworten waren möglich.',
    quelle: VETSTORIA,
    felder: [13],
  },
  {
    id: 'wichtig-digitaler-service',
    gruppe: 'apps',
    thema: PRAXISWAHL,
    titel: 'Welche digitalen Dienste sind Tierhaltern wichtig?',
    kern:
      '89 Prozent der Tierhalter in Großbritannien und Australien finden Erinnerungen an Termine und Impfungen wichtig, 82 Prozent den Zugriff auf die Gesundheitsdaten ihres Tieres (Oktober 2025).',
    land: 'Großbritannien und Australien',
    befragte: VETSTORIA_BEFRAGTE,
    zeitraum: 'Oktober 2025',
    werte: [
      { name: 'Erinnerung an Termine und Impfungen', wert: 89 },
      { name: 'Zusammenfassung nach dem Besuch', wert: 85 },
      { name: 'Termine jederzeit online buchen', wert: 84 },
      { name: 'Zugriff auf Gesundheitsdaten', wert: 82 },
      { name: 'Rezepte online nachbestellen', wert: 75 },
      { name: 'Tipps auf der Praxis-Website', wert: 74 },
      { name: 'Textnachricht oder Chat', wert: 71 },
      { name: 'Formulare vorab ausfüllen', wert: 71 },
      { name: 'am Handy bezahlen', wert: 70 },
      { name: 'Treuepunkte', wert: 49 },
    ],
    hinweis:
      'Auftraggeber ist Vetstoria, ein Anbieter von Online-Buchung und Websites für Tierarztpraxen.',
    quelle: VETSTORIA,
    felder: [9],
  },
  {
    id: 'telemedizin-grossbritannien',
    gruppe: 'telemedizin',
    thema: PRAXISWAHL,
    titel: 'Wie viele Tierhalter nutzen Telemedizin in Großbritannien?',
    kern:
      '7 Prozent der Tierhalter in Großbritannien haben in den vergangenen zwei Jahren Telemedizin für ihr Tier genutzt, 3 Prozent nutzen sie weiterhin (2024).',
    land: 'Großbritannien',
    befragte: CMA_BEFRAGTE,
    zeitraum: 'Ende 2024',
    skala: 20,
    werte: [
      { name: 'in den vergangenen zwei Jahren genutzt', wert: 7 },
      { name: 'nutzen sie weiterhin', wert: 3 },
    ],
    hinweis:
      'Befragt wurden nur Halter, die in den vergangenen zwei Jahren in einer Praxis waren. Wer ausschließlich Online-Dienste nutzt, fehlt deshalb.',
    quelle: CMA,
    felder: [7],
  },
  {
    id: 'ki-fachartikel',
    gruppe: 'forschung',
    thema: FORSCHUNG,
    titel: 'Wie viele Fachartikel zu KI in der Tiermedizin erscheinen pro Jahr?',
    kern:
      'In PubMed kamen 2026 bis zum 29. Dezember 323 Fachartikel zu künstlicher Intelligenz mit Bezug zur Tiermedizin hinzu. ' +
      'Im Jahr 2020 waren es 25.',
    land: 'weltweit',
    befragte: PUBMED_BASIS,
    zeitraum: '2017 bis 29.12.2026',
    einheit: 'artikel',
    werte: [
      { name: '2017', wert: 5 },
      { name: '2018', wert: 2 },
      { name: '2019', wert: 16 },
      { name: '2020', wert: 25 },
      { name: '2021', wert: 35 },
      { name: '2022', wert: 41 },
      { name: '2023', wert: 70 },
      { name: '2024', wert: 109 },
      { name: '2025', wert: 196 },
      { name: '2026', wert: 323 },
    ],
    hinweis:
      'Gezählt nach dem Jahr der Aufnahme in PubMed. In einer Stichprobe von 30 Artikeln betraf rund ein Drittel die Tiermedizin nur am ' +
      'Rand, etwa Studien zu Lebensmitteln. Artikel ohne diese Begriffe in Titel oder Zusammenfassung fehlen.',
    quelle: PUBMED_KI,
    felder: [4],
  },
  {
    id: 'ki-fachartikel-themen',
    gruppe: 'forschung',
    thema: FORSCHUNG,
    titel: 'Worum geht es in den Fachartikeln zu KI in der Tiermedizin?',
    kern:
      'Von 323 Fachartikeln zu KI mit Bezug zur Tiermedizin aus dem Jahr 2026 erwähnen 98 Hunde oder Katzen, 70 Bildgebung und ' +
      '51 Sprachmodelle wie ChatGPT.',
    land: 'weltweit',
    befragte: '323 Fachartikel in PubMed, aufgenommen 2026',
    zeitraum: '2026, bis 29.12.',
    einheit: 'artikel',
    werte: [
      { name: 'Hund oder Katze', wert: 98 },
      { name: 'Bildgebung', wert: 70 },
      { name: 'Sprachmodelle', wert: 51 },
      { name: 'Pathologie und Zytologie', wert: 48 },
      { name: 'Rind', wert: 36 },
      { name: 'Studium und Ausbildung', wert: 22 },
      { name: 'Pferd', wert: 16 },
    ],
    hinweis: 'Ein Artikel kann in mehreren Zeilen stehen oder in keiner. Gesucht ist nach englischen Begriffen in Titel und Zusammenfassung.',
    quelle: PUBMED_KI,
    felder: [11],
  },
  {
    id: 'telemedizin-fachartikel',
    gruppe: 'forschung',
    thema: FORSCHUNG,
    titel: 'Wie viele Fachartikel zu Telemedizin in der Tiermedizin erscheinen pro Jahr?',
    kern:
      'Zu Telemedizin mit Bezug zur Tiermedizin kamen in PubMed 2026 bis zum 29. Dezember 18 Fachartikel hinzu, genauso viele wie 2023.',
    land: 'weltweit',
    befragte: PUBMED_BASIS,
    zeitraum: '2017 bis 29.12.2026',
    einheit: 'artikel',
    werte: [
      { name: '2017', wert: 3 },
      { name: '2018', wert: 3 },
      { name: '2019', wert: 5 },
      { name: '2020', wert: 5 },
      { name: '2021', wert: 8 },
      { name: '2022', wert: 16 },
      { name: '2023', wert: 18 },
      { name: '2024', wert: 13 },
      { name: '2025', wert: 14 },
      { name: '2026', wert: 18 },
    ],
    hinweis: 'Gezählt nach dem Jahr der Aufnahme in PubMed. Bei so kleinen Zahlen schwanken die Jahre stark.',
    quelle: {
      titel: 'PubMed, eigene Abfrage „veterinar*“ und Telemedizin-Begriffe',
      url: 'https://pubmed.ncbi.nlm.nih.gov/?term=veterinar%2A%5Btiab%5D%20AND%20%28telemedicine%5Btiab%5D%20OR%20telehealth%5Btiab%5D%20OR%20teleconsult%2A%5Btiab%5D%20OR%20teletriage%5Btiab%5D%20OR%20%22video%20consult%2A%22%5Btiab%5D%29%20AND%202017%3A2026%5Bcrdt%5D',
      geprueft: '2026-12-29',
    },
    felder: [7],
  },
  {
    id: 'website-systeme',
    gruppe: 'websites',
    thema: TECHNIK,
    titel: 'Womit sind die Websites von Tierarztpraxen gebaut?',
    kern:
      '40,7 Prozent der Tierarztpraxen mit Website in Deutschland nutzen WordPress, 21,2 Prozent einen Homepage-Baukasten wie ' +
      'Jimdo, IONOS oder Wix (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'WordPress', wert: 40.7 },
      { name: 'Jimdo', wert: 5.9 },
      { name: 'IONOS', wert: 5.2 },
      { name: 'Joomla', wert: 4.4 },
      { name: 'Strato', wert: 3.1 },
      { name: 'Wix', wert: 3.0 },
      { name: 'Contao', wert: 2.5 },
      { name: 'andere erkannte Systeme', wert: 6.5 },
      { name: 'System nicht erkennbar', wert: 28.7 },
    ],
    hinweis:
      'Erkannt an Merkmalen im Quelltext der Startseite. Als Baukasten zählen Jimdo, IONOS, Strato, Wix, Duda, Webflow, Squarespace ' +
      'und One.com. Unter den nicht erkennbaren Seiten können weitere Baukästen und WordPress-Seiten sein. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [13],
  },
  {
    id: 'website-technik',
    gruppe: 'websites',
    thema: TECHNIK,
    titel: 'Wie gut sind Praxis-Websites für Handy und Suchmaschinen vorbereitet?',
    kern:
      '9,6 Prozent der Tierarztpraxen mit Website in Deutschland haben eine Startseite ohne Einstellung für Handys, 14,4 Prozent ' +
      'zeichnen die Praxis mit strukturierten Daten aus (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    werte: [
      { name: 'verschlüsselt erreichbar (https)', wert: 91.5 },
      { name: 'Einstellung für Handys vorhanden', wert: 90.4 },
      { name: 'strukturierte Daten vorhanden', wert: 43.6 },
      { name: 'strukturierte Daten zur Praxis selbst', wert: 14.4 },
    ],
    hinweis:
      'Geprüft ist, ob die Startseite die Angabe „viewport“ und Daten im Format JSON-LD enthält. Ob die Seite auf dem Handy gut ' +
      'bedienbar ist, sagt das nicht.',
    quelle: AUSZAEHLUNG,
    felder: [1],
  },
  {
    id: 'website-video-ki',
    gruppe: 'websites',
    thema: TECHNIK,
    titel: 'Wie viele Praxen nennen Videosprechstunde oder KI-Telefonassistenz auf ihrer Website?',
    kern:
      '2,2 Prozent der Tierarztpraxen mit Website in Deutschland nennen dort eine Videosprechstunde oder Telemedizin, 0,4 Prozent ' +
      'einen digitalen Telefonassistenten (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Online-Terminbuchung', wert: 26.9 },
      { name: 'Videosprechstunde oder Telemedizin', wert: 2.2 },
      { name: 'digitaler Telefonassistent', wert: 0.4 },
    ],
    hinweis:
      '46 Praxen nennen Videosprechstunde oder Telemedizin, 9 einen Telefonassistenten. Diese Treffer haben wir einzeln gelesen. ' +
      'Ausgewertet sind die Startseite und bis zu zwei Unterseiten zu Terminen, Angebote auf anderen Unterseiten fehlen. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [4, 8],
  },
  {
    id: 'online-termine-dach',
    gruppe: 'websites',
    thema: DACH,
    titel: 'Online-Termine beim Tierarzt in Deutschland, Österreich und der Schweiz',
    kern:
      'Mindestens 26,9 Prozent der Tierarztpraxen mit Website in Deutschland bieten Online-Termine an, in der Schweiz sind es ' +
      '26,6 und in Österreich 26,1 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Deutschland', wert: 26.9 },
      { name: 'Schweiz', wert: 26.6 },
      { name: 'Österreich', wert: 26.1 },
    ],
    hinweis:
      'Alle Werte sind Untergrenzen. Die Unterschiede liegen innerhalb der statistischen Unsicherheit von rund 5 Prozentpunkten für ' +
      'Österreich und 7 für die Schweiz. Die Balken enden bei 50 Prozent. Der Herausgeber ist an Petleo beteiligt, einem der erkannten Systeme.',
    quelle: AUSZAEHLUNG,
    felder: [2],
  },
  {
    id: 'soziale-netzwerke-dach',
    gruppe: 'websites',
    thema: DACH,
    titel: 'Facebook und Instagram auf Praxis-Websites im Ländervergleich',
    kern:
      'In der Schweiz verlinken 37,7 Prozent der Tierarztpraxen mit Website Instagram, in Deutschland 21,7 und in Österreich ' +
      '18,8 Prozent (Dezember 2026).',
    land: 'Deutschland, Österreich, Schweiz',
    befragte: DACH_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Facebook, Schweiz', wert: 43.5 },
      { name: 'Facebook, Österreich', wert: 36.8 },
      { name: 'Facebook, Deutschland', wert: 26.5 },
      { name: 'Instagram, Schweiz', wert: 37.7 },
      { name: 'Instagram, Deutschland', wert: 21.7 },
      { name: 'Instagram, Österreich', wert: 18.8 },
    ],
    hinweis:
      'Gezählt sind Links auf der Website. Bei Ketten führt der Link oft zum Konto der Kette. Für die Schweiz beträgt die statistische ' +
      'Unsicherheit rund 8 Prozentpunkte. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [1],
  },
  {
    id: 'praxis-websites-online-termine',
    gruppe: 'websites',
    thema: WEBSITES,
    titel: 'Wie viele Tierarztpraxen in Deutschland bieten Online-Termine an?',
    kern:
      'Mindestens 26,9 Prozent der Tierarztpraxen mit Website in Deutschland bieten dort eine Online-Terminbuchung an: ' +
      '555 von 2.062 ausgewerteten Praxen (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    werte: [
      { name: 'Buchungssystem erkannt', wert: 26.9 },
      { name: 'Online-Termine nur im Text erwähnt', wert: 3.9 },
      { name: 'nichts gefunden', wert: 69.2 },
    ],
    hinweis:
      'Der Wert ist eine Untergrenze: Gezählt sind bekannte Buchungssysteme auf der Startseite und bis zu zwei Unterseiten. ' +
      'Unter den Texterwähnungen sind auch Praxen, die Online-Termine ausdrücklich nicht anbieten. Der Herausgeber ist an Petleo ' +
      'beteiligt, einem der erkannten Systeme.',
    quelle: AUSZAEHLUNG,
    felder: [2],
  },
  {
    id: 'praxis-websites-kanaele',
    gruppe: 'websites',
    thema: WEBSITES,
    titel: 'Welche Kanäle verlinken Tierarztpraxen auf ihrer Website?',
    kern:
      '26,5 Prozent der Tierarztpraxen mit Website in Deutschland verlinken dort Facebook, 21,7 Prozent Instagram und ' +
      '2,3 Prozent einen WhatsApp-Kontakt (Dezember 2026).',
    land: 'Deutschland',
    befragte: AUSZAEHLUNG_BASIS,
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Facebook', wert: 26.5 },
      { name: 'Instagram', wert: 21.7 },
      { name: 'WhatsApp', wert: 2.3 },
      { name: 'YouTube', wert: 1.8 },
      { name: 'TikTok', wert: 0.9 },
    ],
    hinweis:
      'Gezählt sind Links. Eine Praxis kann einen Kanal nutzen, ohne ihn auf der Website zu verlinken. Bei Ketten führt der Link ' +
      'oft zum Konto der Kette. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [1],
  },
  {
    id: 'praxis-websites-bundeslaender',
    gruppe: 'websites',
    thema: WEBSITES,
    titel: 'Online-Termine beim Tierarzt nach Bundesland',
    kern:
      'In Berlin bieten 35,1 Prozent der Tierarztpraxen mit Website eine Online-Terminbuchung an, in Hessen 23,2 Prozent ' +
      '(Dezember 2026).',
    land: 'Deutschland, Länder mit mindestens 75 ausgewerteten Praxen',
    befragte: 'je Land 78 (Rheinland-Pfalz) bis 413 (Nordrhein-Westfalen) Praxis-Websites',
    zeitraum: '29.12.2026',
    skala: 50,
    werte: [
      { name: 'Berlin', wert: 35.1 },
      { name: 'Rheinland-Pfalz', wert: 30.8 },
      { name: 'Nordrhein-Westfalen', wert: 29.8 },
      { name: 'Sachsen', wert: 28.8 },
      { name: 'Baden-Württemberg', wert: 26.7 },
      { name: 'Schleswig-Holstein', wert: 25.9 },
      { name: 'Bayern', wert: 25.4 },
      { name: 'Brandenburg', wert: 25.3 },
      { name: 'Niedersachsen', wert: 25.2 },
      { name: 'Hessen', wert: 23.2 },
    ],
    hinweis:
      'Unterschiede von wenigen Prozentpunkten können Zufall sein, weil je Land nur ein Teil der Praxen erfasst ist. Bremen, Hamburg, ' +
      'Mecklenburg-Vorpommern, das Saarland, Sachsen-Anhalt und Thüringen fehlen wegen zu weniger Praxen. Die Balken enden bei 50 Prozent.',
    quelle: AUSZAEHLUNG,
    felder: [],
  },
  {
    id: 'testanrufe-tierarztpraxen',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Wie oft führt ein Anruf in der Tierarztpraxis zum Termin?',
    kern:
      'In den USA kamen Testanrufer 2025 bei 67 Prozent von 5.053 Tierarztpraxen zu einem Terminangebot. Bei 15,1 Prozent lief ' +
      'nur der Anrufbeantworter, bei 8,2 Prozent dauerte die Warteschleife länger als fünf Minuten.',
    land: 'USA (Kalifornien, Minnesota, Ohio, Pennsylvania, Texas, Washington)',
    befragte: '5.053 Anrufe bei allgemeinen Tierarztpraxen',
    zeitraum: '4. Februar bis 11. April 2025',
    werte: [
      { name: 'Termin angeboten', wert: 67 },
      { name: 'nur Anrufbeantworter', wert: 15.1 },
      { name: 'Warteschleife über fünf Minuten', wert: 8.2 },
      { name: 'keine freien Termine oder keine neuen Kunden', wert: 3.9 },
      { name: 'falsche Angaben bei Google Maps', wert: 2.2 },
      { name: 'Auskunft verweigert, etwa ohne Anzahlung', wert: 1.9 },
    ],
    hinweis:
      'Die Anrufer gaben sich als neue Hundehalter mit einem 15 Wochen alten Welpen aus und riefen zu üblichen Geschäftszeiten zwischen 9 und 17 Uhr an. ' +
      'Notfälle und Stammkunden wurden nicht geprüft. Aus Deutschland haben wir keine solche Studie gefunden.',
    quelle: {
      titel: 'Aggarwal, Ramirez-Guillen, Haeder: Secret shopper survey. Journal of the American Veterinary Medical Association 264(1)',
      url: 'https://doi.org/10.2460/javma.25.05.0311',
      geprueft: '2026-12-29',
    },
    felder: [2],
  },
  {
    id: 'online-buchbar-tierhalter',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Welche Tierarzttermine wollen Tierhalter online buchen?',
    kern:
      '75,4 Prozent der Befragten in Deutschland würden Impftermine beim Tierarzt gern online buchen, Notfalltermine nur ' +
      '8,8 Prozent (2021).',
    land: 'Deutschland',
    befragte: DIEZ_BEFRAGTE,
    zeitraum: 'März bis August 2021',
    werte: [
      { name: 'Impfung', wert: 75.4 },
      { name: 'Nachkontrolle', wert: 61.6 },
      { name: 'allgemeine Untersuchung', wert: 57.7 },
      { name: 'Kontrolle nach einer Operation', wert: 45.3 },
      { name: 'Ultraschall, Röntgen, Bluttest', wert: 41.2 },
      { name: 'Notfall', wert: 8.8 },
    ],
    hinweis:
      'Die Umfrage lief online und wurde auch von Telemedizin-Anbietern verteilt. Sie ist nicht repräsentativ: 59 Prozent der ' +
      'Befragten waren unter 35 Jahre alt. Mehrere Antworten waren möglich.',
    quelle: DIEZ,
    felder: [2],
  },
  {
    id: 'stoert-beim-tierarztbesuch',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Was stört Tierhalter am Besuch in der Tierarztpraxis?',
    kern: '59,2 Prozent der Befragten in Deutschland stören am Tierarztbesuch die Wartezeiten, 11 Prozent die Kosten (2021).',
    land: 'Deutschland',
    befragte: DIEZ_BEFRAGTE,
    zeitraum: 'März bis August 2021',
    werte: [
      { name: 'Wartezeiten', wert: 59.2 },
      { name: 'nervöse oder aggressive Tiere', wert: 55 },
      { name: 'Stress', wert: 38.4 },
      { name: 'Anfahrt', wert: 29.6 },
      { name: 'Zeitaufwand', wert: 29.6 },
      { name: 'Kosten', wert: 11 },
    ],
    hinweis:
      'Die Befragung liegt vor der neuen Gebührenordnung vom November 2022. Beim Thema Kosten kann die Antwort heute anders ' +
      'ausfallen. Nicht repräsentativ, mehrere Antworten möglich.',
    quelle: DIEZ,
    felder: [],
  },
  {
    id: 'buchungsweg-tierhalter',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Telefon oder online: Wie buchen Tierhalter am liebsten?',
    kern:
      'Für Termine ohne Eile greifen 43 Prozent der Tierhalter in Großbritannien und Australien am liebsten zum Telefon, ' +
      '27 Prozent nutzen am liebsten eine Online-Buchung (Oktober 2025).',
    land: 'Großbritannien und Australien',
    befragte: VETSTORIA_BEFRAGTE,
    zeitraum: 'Oktober 2025',
    werte: [
      { name: 'Telefon', wert: 43 },
      { name: 'Online-Buchung', wert: 27 },
      { name: 'persönlich in der Praxis', wert: 11 },
      { name: 'E-Mail', wert: 8 },
      { name: 'Chat', wert: 6 },
      { name: 'Textnachricht', wert: 5 },
    ],
    hinweis: 'Auftraggeber ist Vetstoria, ein Anbieter von Online-Buchung für Tierarztpraxen.',
    quelle: VETSTORIA,
    felder: [2],
  },
  {
    id: 'probleme-terminbuchung',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Woran hakt es bei der Terminbuchung?',
    kern:
      '58 Prozent der Tierhalter in Großbritannien und Australien hatten schon Probleme, einen Tierarzttermin zu buchen. ' +
      'Am häufigsten fehlte ein freier Termin (Oktober 2025).',
    land: 'Großbritannien und Australien',
    befragte: `${VETSTORIA_BEFRAGTE}; die Werte gelten für jene mit Problemen`,
    zeitraum: 'Oktober 2025',
    werte: [
      { name: 'kein freier Termin', wert: 47 },
      { name: 'lange Warteschleife', wert: 41 },
      { name: 'keine Online-Buchung', wert: 34 },
      { name: 'keine Buchung außerhalb der Öffnungszeiten', wert: 32 },
      { name: 'Praxis schwer erreichbar', wert: 32 },
      { name: 'umständlicher Ablauf', wert: 25 },
    ],
    hinweis:
      'Auftraggeber ist Vetstoria, ein Anbieter von Online-Buchung. Im Blog nennt Vetstoria an einer Stelle 38 statt 58 Prozent, ' +
      'wir folgen dem Bericht.',
    quelle: VETSTORIA,
    felder: [],
  },
  {
    id: 'telemedizin-erfahrung-tierhalter',
    gruppe: 'tierhalter',
    thema: TELEMEDIZIN,
    titel: 'Wie viele Tierhalter hatten 2021 schon eine Online-Beratung?',
    kern:
      '11 Prozent der Befragten in Deutschland hatten sich 2021 schon einmal telemedizinisch von einem Tierarzt beraten lassen. ' +
      '70,7 Prozent hielten Telemedizin für nützlich.',
    land: 'Deutschland',
    befragte: DIEZ_BEFRAGTE,
    zeitraum: 'März bis August 2021',
    werte: [
      { name: 'halten Telemedizin für nützlich', wert: 70.7 },
      { name: 'schon beim Tierarzt genutzt', wert: 11 },
      { name: 'schon beim Arzt genutzt', wert: 5.5 },
      { name: 'noch nie genutzt', wert: 84.3 },
    ],
    hinweis:
      'Die Umfrage wurde auch von Telemedizin-Anbietern verteilt und ist nicht repräsentativ. Sie stammt aus der Corona-Zeit.',
    quelle: DIEZ,
    felder: [7, 8],
  },
  {
    id: 'tierarzttermin-und-beruf',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Wie oft scheitert der Tierarzttermin am Beruf?',
    kern:
      '40 Prozent der befragten Tierhalter in Deutschland haben aus beruflichen Gründen schon einmal auf einen Tierarzttermin ' +
      'verzichtet oder ihn verschoben (YouGov, 2026).',
    land: 'Deutschland',
    befragte: 'Tierhalter, Zahl in der Meldung nicht genannt',
    zeitraum: 'veröffentlicht im Juli 2026',
    werte: [
      { name: 'schon einmal verzichtet oder verschoben', wert: 40 },
      { name: 'beim letzten Besuch Überstunden oder Freizeitausgleich genutzt', wert: 22.6 },
      { name: 'beim letzten Besuch Urlaub genommen', wert: 9.4 },
      { name: 'beim letzten Besuch anders freigestellt', wert: 6.6 },
    ],
    hinweis: 'Auftraggeber ist die Tierarztkette Rex. Wir kennen nur die Meldung, nicht die Umfrage im Original.',
    quelle: {
      titel: 'Thieme Tiermedizin über die YouGov-Umfrage, 10.07.2026',
      url: 'https://tiermedizin.thieme.de/aktuelles/vet-news/detail/wenn-der-tierarztbesuch-zur-organisationsfrage-wird-2430',
      geprueft: '2026-12-29',
    },
    felder: [2],
  },
  {
    id: 'arzttermine-online',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Zum Vergleich: Wie viele Menschen buchen Arzttermine online?',
    kern:
      'In der Humanmedizin haben 64 Prozent der Menschen in Deutschland ab 16 Jahren schon einmal einen Arzttermin online ' +
      'vereinbart (2025). 2023 waren es 36 Prozent.',
    land: 'Deutschland, Humanmedizin',
    befragte: '1.145 Personen ab 16 Jahren, repräsentativ (2025)',
    zeitraum: '2023 bis 2025',
    werte: [
      { name: '2023', wert: 36 },
      { name: '2024', wert: 50 },
      { name: '2025', wert: 64 },
    ],
    hinweis:
      'Die Zahl gilt für Arztpraxen. Für Tierarztpraxen in Deutschland haben wir keine repräsentative Erhebung gefunden.',
    quelle: {
      titel: 'Bitkom: Zwei Drittel vereinbaren Arzttermine online, 22.12.2025',
      url: 'https://www.bitkom.org/Presse/Presseinformation/Zwei-Drittel-vereinbaren-Arzttermine-online',
      geprueft: '2026-12-29',
    },
    felder: [],
  },
  {
    id: 'online-termine-arztpraxen',
    gruppe: 'termine',
    thema: TERMINE,
    titel: 'Zum Vergleich: Wie viele Arztpraxen bieten Online-Termine an?',
    kern:
      'In der Humanmedizin bieten 40 Prozent der Arztpraxen in Deutschland Online-Termine an (2025), 7 Prozentpunkte mehr als ' +
      'im Vorjahr. Ein Drittel der Praxen rechnet dadurch mit mehr versäumten Terminen.',
    land: 'Deutschland, Humanmedizin',
    befragte: '1.719 Praxen, davon 340 psychotherapeutische, repräsentativ gewichtet',
    zeitraum: 'Juni und Juli 2025',
    werte: [
      { name: 'Arztpraxen', wert: 40 },
      { name: 'psychotherapeutische Praxen', wert: 14 },
      { name: 'alle Praxen', wert: 31 },
    ],
    hinweis:
      'Praxen mit Online-Terminen berichten laut Studie tendenziell auch häufiger von höheren Ausfallquoten. Ob das an der ' +
      'Buchung selbst liegt, zeigt die Befragung nicht. Tierarztpraxen wurden nicht befragt.',
    quelle: {
      titel: 'IGES Institut für die KBV: PraxisBarometer Digitalisierung 2025, Kurzbericht (PDF)',
      url: 'https://www.iges.com/sites/igesgruppe/iges/content/e2622/e2634/e5722/e16695/e16696/e16698/attr_objs16700/Praxisbarometer_Digitalisierung_2025_Kurzbericht_IGES_ger.pdf',
      geprueft: '2026-12-29',
    },
    felder: [2],
  },
  {
    id: 'telemedizin-usa-rueckgang',
    gruppe: 'telemedizin',
    thema: TELEMEDIZIN,
    titel: 'Wie viele Praxen in den USA bieten Telemedizin an?',
    kern: 'In den USA nutzten 2024 laut Tierärzteverband AVMA 29,2 Prozent der Praxen Telemedizin, 2023 waren es 38 Prozent.',
    land: 'USA',
    befragte: '524 Praxen (2024), davon 93,9 Prozent unabhängig',
    zeitraum: '2023 und 2024',
    werte: [
      { name: '2023', wert: 38 },
      { name: '2024', wert: 29.2 },
    ],
    hinweis: 'Praxen großer Ketten sind in der Stichprobe schwach vertreten.',
    quelle: AVMA_DVM360,
    felder: [8],
  },
  {
    id: 'marktanteile-praxissoftware',
    gruppe: 'software',
    thema: SOFTWARE,
    titel: 'Welche Praxissoftware nutzen Tierarztpraxen in Nordamerika?',
    kern:
      'In Nordamerika ist Avimark mit 25,4 Prozent der Praxen die am weitesten verbreitete Praxissoftware, vor Cornerstone ' +
      '(19,5 Prozent) und ezyVet (16,5 Prozent, 2026).',
    land: 'USA und Kanada ohne Québec',
    befragte: '1.273 Praxen, davon 1.155 Nennungen einer Software',
    zeitraum: '13.01. bis 04.03.2026',
    skala: 30,
    werte: [
      { name: 'Avimark (Covetrus)', wert: 25.4 },
      { name: 'Cornerstone (IDEXX)', wert: 19.5 },
      { name: 'ezyVet (IDEXX)', wert: 16.5 },
      { name: 'Pulse (Covetrus)', wert: 7.4 },
      { name: 'Impromed und Infinity (Covetrus)', wert: 5.8 },
      { name: 'Shepherd', wert: 4.2 },
      { name: 'DaySmart Vet', wert: 4 },
      { name: 'Neo (IDEXX)', wert: 4 },
      { name: 'Vetspire', wert: 3.2 },
      { name: 'Instinct', wert: 1.9 },
      { name: 'Digitail', wert: 0.8 },
      { name: 'Provet Cloud', wert: 0.6 },
      { name: 'alle übrigen', wert: 6.5 },
    ],
    hinweis:
      'Anteile nach Zahl der Praxen, gewichtet nach Land. Die Ketten Banfield und VCA fehlen, weil sie eigene Software nutzen. ' +
      'Auftraggeber und Hauptautor Jon Ayers leitete bis 2019 den Anbieter IDEXX. Die Balken enden bei 30 Prozent.',
    quelle: ASIPS,
    felder: [6],
  },
  {
    id: 'cloud-oder-server',
    gruppe: 'software',
    thema: SOFTWARE,
    titel: 'Cloud oder eigener Server: Wo läuft die Praxissoftware?',
    kern: 'In Nordamerika läuft die Praxissoftware bei 56,9 Prozent der Praxen auf einem eigenen Server und bei 43,1 Prozent in der Cloud (2026).',
    land: 'USA und Kanada ohne Québec',
    befragte: '1.147 Nennungen einer Software',
    zeitraum: '13.01. bis 04.03.2026',
    werte: [
      { name: 'Server in der Praxis', wert: 56.9 },
      { name: 'Cloud', wert: 43.1 },
    ],
    hinweis: 'Ungewichtete Auszählung derselben Umfrage, Tierheime ausgenommen.',
    quelle: ASIPS,
    felder: [6],
  },
  {
    id: 'praxissoftware-nutzung-usa',
    gruppe: 'software',
    thema: SOFTWARE,
    titel: 'Wie viele Praxen arbeiten ohne Praxissoftware?',
    kern: 'In den USA arbeiteten 2024 laut Tierärzteverband AVMA 23,5 Prozent der Praxen ohne Praxissoftware.',
    land: 'USA',
    befragte: '524 Praxen, davon 93,9 Prozent unabhängig',
    zeitraum: '2024',
    werte: [
      { name: 'mit Praxissoftware', wert: 76.5 },
      { name: 'ohne Praxissoftware', wert: 23.5 },
    ],
    hinweis:
      'Der Artikel nennt den Anteil ohne Praxissoftware, der Rest ist daraus berechnet. Praxen großer Ketten sind schwach vertreten.',
    quelle: AVMA_DVM360,
    felder: [],
  },
  {
    id: 'smarte-geraete-nutzung',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Welche smarten Geräte nutzen Tierhalter?',
    kern:
      '32 Prozent der Haustierhalter in Deutschland nutzen mindestens ein smartes Gerät für ihr Tier. Am häufigsten sind GPS-Tracker mit 13 Prozent (Bitkom, Sommer 2026).',
    land: 'Deutschland',
    befragte: '436 Haustierhalter ab 16 Jahren, Teil einer repräsentativen Telefonumfrage unter 1.006 Personen',
    zeitraum: '6. Juli bis 9. August 2026',
    skala: 50,
    werte: [
      { name: 'mindestens ein Gerät', wert: 32 },
      { name: 'GPS-Tracker', wert: 13 },
      { name: 'Trinksystem', wert: 12 },
      { name: 'Spielzeug', wert: 9 },
      { name: 'Haustierklappe', wert: 6 },
      { name: 'Kamera', wert: 5 },
      { name: 'Fütterungssystem', wert: 4 },
      { name: 'selbstreinigendes Tierklo', wert: 3 },
    ],
    hinweis:
      'Gefragt wurde nach Geräten, nicht nach Apps von Tierarztpraxen. Bei 436 Befragten können kleine Unterschiede Zufall sein. Die Balken enden bei 50 Prozent.',
    quelle: BITKOM,
    felder: [9],
  },
  {
    id: 'smarte-geraete-interesse',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Welche smarten Geräte kommen für Tierhalter infrage?',
    kern:
      '26 Prozent der Haustierhalter in Deutschland können sich vorstellen, einen GPS-Tracker für ihr Tier zu nutzen, 28 Prozent ein selbstreinigendes Tierklo (Bitkom, Sommer 2026).',
    land: 'Deutschland',
    befragte: '436 Haustierhalter ab 16 Jahren, Teil einer repräsentativen Telefonumfrage unter 1.006 Personen',
    zeitraum: '6. Juli bis 9. August 2026',
    skala: 50,
    werte: [
      { name: 'selbstreinigendes Tierklo', wert: 28 },
      { name: 'GPS-Tracker', wert: 26 },
      { name: 'Trinksystem', wert: 26 },
      { name: 'Haustierklappe', wert: 23 },
      { name: 'Spielzeug', wert: 18 },
      { name: 'Fütterungssystem', wert: 11 },
      { name: 'Kamera', wert: 6 },
    ],
    hinweis:
      'Vorstellen können heißt nicht kaufen. Die Balken enden bei 50 Prozent.',
    quelle: BITKOM,
    felder: [],
  },
  {
    id: 'smarte-geraete-meinung',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Was denken Tierhalter über smarte Technik?',
    kern:
      '57 Prozent der Haustierhalter in Deutschland finden, dass smarte Geräte den Alltag mit dem Tier erleichtern. 63 Prozent finden es falsch, die Pflege zu automatisieren (Bitkom, Sommer 2026).',
    land: 'Deutschland',
    befragte: '436 Haustierhalter ab 16 Jahren, Teil einer repräsentativen Telefonumfrage unter 1.006 Personen',
    zeitraum: '6. Juli bis 9. August 2026',
    werte: [
      { name: 'Pflege automatisieren ist falsch', wert: 63 },
      { name: 'erleichtert den Alltag', wert: 57 },
      { name: 'Nähe zum Tier geht verloren', wert: 56 },
      { name: 'Tier lässt sich leichter allein lassen', wert: 39 },
      { name: 'Gesundheit besser im Blick', wert: 31 },
    ],
    hinweis:
      'Anteil der Befragten, die der Aussage zustimmen. Auftraggeber ist der Digitalverband Bitkom, ein Verband der Digitalwirtschaft.',
    quelle: BITKOM,
    felder: [],
  },
  {
    id: 'gesundheits-app-wunsch',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Wollen Tierhalter eine Gesundheits-App für ihr Tier?',
    kern:
      '47 Prozent von 1.948 befragten Tierhaltern in Deutschland wünschen sich digitale Lösungen wie eine Gesundheits-App für ihr Tier (Haustier-Studie, Sommer 2024).',
    land: 'Deutschland',
    befragte: '1.948 Tierhalter, online befragt',
    zeitraum: 'Juni bis August 2024',
    werte: [
      { name: 'wünschen sich digitale Lösungen', wert: 47 },
    ],
    hinweis:
      'Die Studie kommt von der Agentur Takefive-media, mehrere Unternehmen der Heimtierbranche haben sie unterstützt. Ob die Befragten repräsentativ sind, steht in den veröffentlichten Texten nicht.',
    quelle: INTERZOO,
    felder: [9],
  },
  {
    id: 'informationsquellen-tierhalter',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Wo informieren sich Tierhalter?',
    kern:
      '63 Prozent der befragten Tierhalter in Deutschland informieren sich im Internet über ihr Tier, 59 Prozent bei Tierärzten (Haustier-Studie, Sommer 2024).',
    land: 'Deutschland',
    befragte: '1.948 Tierhalter, online befragt',
    zeitraum: 'Juni bis August 2024',
    werte: [
      { name: 'Internet', wert: 63 },
      { name: 'Tierärzte', wert: 59 },
      { name: 'andere Tierhalter', wert: 51 },
    ],
    hinweis:
      'Mehrere Antworten waren möglich. Wer online befragt wird, nutzt das Internet vermutlich häufiger als andere. KI-Werkzeuge zieht laut Studie rund ein Fünftel für Recherche und Einkauf in Betracht.',
    quelle: HAUSTIERSTUDIE,
    felder: [],
  },
  {
    id: 'gesundheit-ueberwachen-uk',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Womit überwachen Tierhalter die Gesundheit ihres Tieres?',
    kern:
      'In Großbritannien nutzen 10 Prozent der Hunde- und Katzenhalter, die auf das Wohlbefinden ihres Tieres achten, eine App, die an Medikamente oder andere Gesundheitsthemen erinnert (Herbst 2026).',
    land: 'Großbritannien',
    befragte: '4.848 Hunde- und Katzenhalter, die auf das Wohlbefinden ihres Tieres achten',
    zeitraum: 'Oktober und November 2026',
    skala: 50,
    werte: [
      { name: 'Kamera', wert: 16 },
      { name: 'GPS- oder Ortungstracker', wert: 13 },
      { name: 'digitaler Tierarzt- oder Gesundheitsdienst', wert: 11 },
      { name: 'Aktivitäts- oder Schritttracker', wert: 10 },
      { name: 'App zur Erinnerung an Medikamente', wert: 10 },
      { name: 'App oder Gerät für Futter', wert: 10 },
      { name: 'App für das Gewicht', wert: 9 },
      { name: 'Schlafmonitor', wert: 7 },
      { name: 'Blutzuckermessgerät', wert: 5 },
    ],
    hinweis:
      'Auftraggeber ist die Futtermarke Purina Pro Plan, befragt hat OnePoll. Die Balken enden bei 50 Prozent.',
    quelle: PURINA,
    felder: [9],
  },
  {
    id: 'wuensche-tiertechnik-uk',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Welche Technik wünschen sich Tierhalter als Nächstes?',
    kern:
      'In Großbritannien wünschen sich 39 Prozent der Hunde- und Katzenhalter, die schon Technik für ihr Tier nutzen, eine bessere Überwachung der Gesundheit, um Krankheiten früh zu erkennen (Dezember 2025).',
    land: 'Großbritannien',
    befragte: '1.000 Hunde- und Katzenhalter, die mindestens ein technisches Gerät für ihr Tier nutzen',
    zeitraum: '24. bis 29. Dezember 2025',
    werte: [
      { name: 'Krankheiten früher erkennen', wert: 39 },
      { name: 'Schutz vor Diebstahl', wert: 38 },
      { name: 'mehrere Tiere verwalten', wert: 34 },
      { name: 'persönliches Training', wert: 32 },
      { name: 'KI-Auswertung von Verhalten', wert: 28 },
      { name: 'Geräte besser verbinden', wert: 27 },
      { name: 'kein Interesse', wert: 9 },
    ],
    hinweis:
      'Halter ohne Technik wurden nicht befragt. Mit den deutschen Zahlen lässt sich die Umfrage deshalb nicht vergleichen. Auftraggeber ist der Tierversicherer Petplan.',
    quelle: PETPLAN,
    felder: [],
  },
  {
    id: 'downloads-tierhalter-apps',
    gruppe: 'apps',
    thema: SMART,
    titel: 'Welche Apps aus dieser Übersicht laden Tierhalter am häufigsten?',
    kern:
      'DogPack hat bei Google Play mindestens 1 Million Downloads, DOGORAMA mindestens 500.000. Agria, felmo, ' +
      'FirstVet, Petleo, PetsApp und petsXL liegen bei mindestens 100.000 (Dezember 2026).',
    land: 'weltweit',
    befragte: 'Downloadstufen im Google Play Store, 11 Apps von Anbietern dieser Übersicht ab 10.000 Downloads',
    zeitraum: '29.12.2026',
    einheit: 'mindestens',
    werte: [
      { name: 'DogPack', wert: 1000000 },
      { name: 'DOGORAMA', wert: 500000 },
      { name: 'Agria', wert: 100000 },
      { name: 'felmo', wert: 100000 },
      { name: 'FirstVet', wert: 100000 },
      { name: 'Petleo', wert: 100000 },
      { name: 'PetsApp', wert: 100000 },
      { name: 'petsXL', wert: 100000 },
      { name: 'AnimalChat', wert: 10000 },
      { name: 'MeinTASSO', wert: 10000 },
      { name: 'Pfotendoctor', wert: 10000 },
    ],
    hinweis:
      'Google nennt nur Stufen, der wahre Wert liegt zwischen der genannten und der nächsten Stufe. Gleiche Stufen stehen ' +
      'alphabetisch. Downloads aus Apples App Store fehlen, und die Zahl sagt nichts über aktive Nutzer. Der Herausgeber ist an Petleo beteiligt.',
    quelle: { titel: 'Google Play, Seiten der einzelnen Apps', url: 'https://play.google.com/store/apps', geprueft: '2026-12-29' },
    felder: [1, 9],
  },
  {
    id: 'register-schweiz',
    gruppe: 'register',
    thema: REGISTER,
    titel: 'Wie viele Hunde und Katzen sind in der Schweiz registriert?',
    kern:
      'In der Schweiz waren Ende September 2026 laut Identitas 817.712 Katzen und 548.304 Hunde registriert. ' +
      'Im Januar 2016 waren es 274.360 Katzen und 485.482 Hunde.',
    land: 'Schweiz',
    befragte: 'alle registrierten lebenden Tiere mit Halteradresse in der Schweiz',
    zeitraum: 'Januar 2016 bis September 2026, monatlich',
    einheit: 'tiere',
    linie: {
      beginn: REIHE_BEGINN,
      reihen: [
        { name: 'Katzen', farbe: '#b4470b', werte: KATZEN_CH },
        { name: 'Hunde', farbe: '#176595', werte: HUNDE_CH },
      ],
    },
    werte: [
      ...jeDezember(KATZEN_CH).map((w) => ({ ...w, name: `Katzen, ${w.name}` })),
      { name: 'Katzen, September 2026', wert: KATZEN_CH[KATZEN_CH.length - 1] },
      ...jeDezember(HUNDE_CH).map((w) => ({ ...w, name: `Hunde, ${w.name}` })),
      { name: 'Hunde, September 2026', wert: HUNDE_CH[HUNDE_CH.length - 1] },
    ],
    hinweis:
      'Hunde müssen in der Schweiz registriert werden, Katzen freiwillig. Die Kurve der Katzen zeigt deshalb vor allem, ' +
      'dass mehr Halter ihr Tier eintragen, und nicht, wie viele Katzen es gibt.',
    quelle: { titel: 'Identitas AG: Tierstatistik, Auswertung vom 19.10.2026', url: 'https://www.identitas.ch/tierstatistik', geprueft: '2026-12-29' },
    felder: [12],
  },
  {
    id: 'register-oesterreich',
    gruppe: 'register',
    thema: REGISTER,
    titel: 'Wie viele Hunde sind in Österreich registriert?',
    kern:
      'In der österreichischen Heimtierdatenbank standen 2024 laut Tierschutzbericht 730.861 Hunde, 2020 waren es 547.652.',
    land: 'Österreich',
    befragte: 'alle Hunde in der amtlichen Heimtierdatenbank',
    zeitraum: '2020 bis 2024',
    einheit: 'tiere',
    werte: [
      { name: '2020', wert: 547652 },
      { name: '2021', wert: 597052 },
      { name: '2022', wert: 643082 },
      { name: '2023', wert: 686677 },
      { name: '2024', wert: 730861 },
    ],
    hinweis:
      'Der Zuwachs besteht laut Ministerium wahrscheinlich nicht nur aus neuen Hunden. Dazu kommen Nachmeldungen und verstorbene ' +
      'Hunde, die nicht abgemeldet wurden. Zugleich fehlt nach Schätzungen eine sechsstellige Zahl nicht registrierter Hunde.',
    quelle: { titel: 'Bundesministerium für Arbeit, Soziales, Gesundheit, Pflege und Konsumentenschutz: Tierschutzbericht 2025, Tabelle 1', url: 'https://www.parlament.gv.at/dokument/XXVIII/III/215/imfname_1707348.pdf', geprueft: '2026-12-29' },
    felder: [12],
  },
  {
    id: 'register-tasso',
    gruppe: 'register',
    thema: REGISTER,
    titel: 'Wie viele Tiere sind bei TASSO registriert?',
    kern: 'Bei TASSO sind nach eigenen Angaben rund 11,5 Millionen Tiere registriert (2025), 2021 waren es 10 Millionen.',
    land: 'vor allem Deutschland',
    befragte: 'Eigenangabe des Vereins',
    zeitraum: '2021 und 2025',
    einheit: 'tiere',
    werte: [
      { name: '2021', wert: 10000000 },
      { name: '2025', wert: 11500000 },
    ],
    hinweis:
      'Gerundete Angaben aus einer Broschüre. TASSO nimmt auch Tiere aus Österreich und der Schweiz auf. In Deutschland gibt es ' +
      'keine bundesweite Registrierungspflicht und mehrere Register, eine Gesamtzahl fehlt deshalb.',
    quelle: { titel: 'TASSO e.V.: Broschüre „TASSO in Zahlen“, Oktober 2025', url: 'https://www.tasso.net/getattachment/0832285f-2c9b-48bd-a045-8138d5eeb541/attachment.aspx', geprueft: '2026-12-29' },
    felder: [12],
  },
];

/** Themenseiten: ein Thema aus den Statistiken, ausführlich und mit eigenem Video. */
export interface Themenseite {
  slug: string;
  kategorie: number;
  kurzTitel: string;
  h1: string;
  titleTag: string;
  description: string;
  definition: string;
  lead: string;
  statistiken: string[];
  abschnitte: { h2: string; absaetze: string[] }[];
  fragen: { frage: string; antwort: string }[];
  /** Verweis auf eine Themenseite, die eine naheliegende Frage beantwortet, statt sie hier zu wiederholen. */
  verwandt?: { slug: string; satz: string }[];
  video: Video;
}

export interface Video {
  datei: string;
  poster: string;
  titel: string;
  beschreibung: string;
  veroeffentlicht: string;
  sekunden: number;
  /** Fassung 4:5 für soziale Netzwerke. */
  hochformat?: string;
}

export const THEMEN: Themenseite[] = [
  {
    slug: PERSONAL,
    kategorie: 13,
    kurzTitel: 'Stellenanzeigen von Tierarztpraxen in Zahlen',
    h1: 'Stellenanzeigen von Tierarztpraxen: Was sagen die Zahlen?',
    titleTag: 'Stellenanzeigen von Tierarztpraxen: Zahlen 2026',
    description:
      'Wie viele Tierarztpraxen ein Gehalt nennen, womit sie um Personal werben und wo Bewerber suchen. Acht Statistiken mit Quellen.',
    definition:
      'Zehn von 495 Stellenseiten deutscher Tierarztpraxen nennen einen Betrag für Gehalt oder Vergütung, das sind 2,0 Prozent. Jede vierte ' +
      'beschreibt die Bezahlung nur mit Worten (eigene Auszählung, Dezember 2026).',
    lead:
      'Was erfährt jemand, der auf der Website einer Praxis nach einer Stelle sucht? Wir haben die verlinkten Stellenseiten gelesen und ' +
      'danebengestellt, worauf Bewerber achten.',
    statistiken: [
      'personal-gehalt-stellenseiten',
      'personal-inhalt-stellenseiten',
      'personal-bewerbung-stellenseiten',
      'personal-besetzungswege',
      'personal-gehalt-reaktion',
      'personal-anzeige-kriterien',
      'personal-suchorte',
      'personal-stellenseiten-usa',
    ],
    abschnitte: [
      {
        h2: 'Mehr als jede vierte Praxis verlinkt eine Stellenseite',
        absaetze: [
          '27,6 Prozent der Praxis-Websites in Deutschland verlinken auf der Startseite Stellenangebote. Von diesen 569 Links führen einige zu ' +
            'PDF-Dateien, E-Mail-Adressen oder zur selben Seite einer Praxisgruppe. Übrig blieben 495 Seiten, die wir lesen konnten.',
          'Welche Berufe gesucht werden, haben wir nicht gezählt. Auf vielen Stellenseiten steht auch die Teamliste, und eine Auszählung nach ' +
            'Wörtern kann beides nicht trennen.',
        ],
      },
      {
        h2: 'Österreich verlangt ein Mindestgehalt in der Anzeige',
        absaetze: [
          'In Österreich müssen Arbeitgeber in Stellenanzeigen das Mindestentgelt nennen, so steht es in § 9 des Gleichbehandlungsgesetzes. Auf ' +
            '5 von 22 österreichischen Stellenseiten fanden wir einen Betrag. Viele dieser Seiten schreiben allerdings keine konkrete Stelle aus, ' +
            'und die Zahl ist klein.',
          'Deutschland hätte die EU-Richtlinie zur Entgelttransparenz bis zum 7. Juni 2026 umsetzen müssen. Anfang Dezember 2026 gab es noch ' +
            'kein Gesetz. Die Richtlinie sieht vor, dass Bewerber das Einstiegsgehalt oder eine Spanne vor dem Gespräch erfahren, zum Beispiel ' +
            'aus der Anzeige.',
        ],
      },
      {
        h2: 'Eine Spanne sagt mehr als „attraktive Vergütung“',
        absaetze: [
          'In der britischen Umfrage von 2019 bekamen 57 Prozent der Tierärzte einen schlechten Eindruck von Anzeigen ohne Gehalt. Das Wort ' +
            '„competitive“, vergleichbar mit „attraktiv“, fanden 52,7 Prozent sehr ärgerlich.',
          'Wer kein festes Gehalt nennen will, kann eine Spanne angeben und dazuschreiben, wovon sie abhängt. Einige deutsche Praxen verweisen auf ' +
            'eine Gehaltstabelle oder den Tarifvertrag für Tiermedizinische Fachangestellte. Der Einstiegsbetrag steht selten dabei.',
        ],
      },
      {
        h2: 'Kaum eine Praxis zeichnet ihre Stellen für Google aus',
        absaetze: [
          'Google zeigt Stellenanzeigen in einem eigenen Bereich der Suche. Dafür braucht die Seite Angaben im Quelltext, die Google unter dem ' +
            'Namen „JobPosting“ beschreibt: Beruf, Ort, Datum und wenn möglich das Gehalt. Wir fanden sie auf 8 von 495 Stellenseiten.',
          'Fragen Sie Ihre Agentur oder das Stellenportal, ob diese Angaben auf der Seite stehen, bevor Sie eine Anzeige veröffentlichen, und ' +
            'nehmen Sie besetzte Stellen wieder von der Seite.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Was gehört auf die Stellenseite einer Tierarztpraxis?',
        antwort:
          'Beruf, Ort, Arbeitszeit, Dienste, eine Gehaltsspanne und ein Kontakt für die Bewerbung. Einen Betrag nennen bisher nur 2,0 Prozent der ' +
          'Stellenseiten deutscher Praxen. Damit Google die Stelle in seiner Jobsuche zeigen kann, braucht die Seite Angaben nach dem Muster ' +
          '„JobPosting“. Die fanden wir auf 8 von 495 Seiten (eigene Auszählung, Dezember 2026).',
      },
      {
        frage: 'Muss eine Tierarztpraxis in Deutschland das Gehalt in die Stellenanzeige schreiben?',
        antwort:
          'Eine allgemeine Pflicht gab es für private Arbeitgeber Anfang Dezember 2026 nicht. Das Gesetz zur EU-Richtlinie über ' +
          'Entgelttransparenz stand noch aus. Den aktuellen Stand kennt eine Beratung im Arbeitsrecht.',
      },
      {
        frage: 'Lohnt sich eine eigene Stellenseite, wenn es Jobbörsen gibt?',
        antwort:
          'Beides wird genutzt. Bei 70 Prozent der Neueinstellungen 2025 suchten Betriebe über die eigene Website, bei 57 Prozent über ' +
          'Jobbörsen im Internet. Entscheidend waren sie fast gleich oft, nämlich bei 20 und 21 Prozent (IAB, alle Branchen).',
      },
      {
        frage: 'Gibt es solche Zahlen auch für Bewerber in deutschen Tierarztpraxen?',
        antwort:
          'Eine deutsche Umfrage dazu, worauf Tierärzte oder Tiermedizinische Fachangestellte in Stellenanzeigen achten, haben wir nicht ' +
          'gefunden. Die Angaben auf dieser Seite stammen aus Großbritannien und den USA.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxis-stellenanzeigen.mp4',
      hochformat: 'videos/tierarztpraxis-stellenanzeigen-4x5.mp4',
      poster: 'videos/tierarztpraxis-stellenanzeigen.png',
      titel: 'Stellenanzeigen von Tierarztpraxen in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Gehalt auf Stellenseiten deutscher Tierarztpraxen, Zusagen zur Arbeitszeit, Reaktion auf fehlendes Gehalt in Großbritannien und Wege der Stellenbesetzung in Deutschland. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: PREISE,
    kategorie: 1,
    kurzTitel: 'Preise von Tierarztpraxen im Internet in Zahlen',
    h1: 'Preise auf der Praxis-Website: Was sagen die Zahlen?',
    titleTag: 'Preise auf der Praxis-Website: Zahlen für Tierarztpraxen',
    description:
      'Wie viele Tierarztpraxen online Preise nennen, was auf den Preisseiten steht und wonach Tierhalter fragen. Acht Statistiken mit Quellen.',
    definition:
      '12,0 Prozent der Praxis-Websites in Deutschland verlinken auf der Startseite eine Seite zu Preisen oder Gebühren. Zwei von drei dieser ' +
      'Seiten nennen keinen Betrag (eigene Auszählung von 2.062 Websites, Dezember 2026).',
    lead:
      'Was kostet eine Impfung, was eine Kastration? Diese Seite zeigt, wie oft Praxis-Websites darauf antworten und welche Preise ' +
      'Tierhalter suchen.',
    statistiken: [
      'preise-praxis-startseiten',
      'preise-seiten-inhalt',
      'preise-praxis-startseiten-dach',
      'preise-gesuchte-leistungen',
      'preise-wege-tierhalter',
      'gebuehrenordnung-bekanntheit',
      'preise-websites-usa',
      'preise-websites-grossbritannien',
    ],
    abschnitte: [
      {
        h2: 'Auf deutschen Preisseiten steht meist die Gebührenordnung',
        absaetze: [
          'Die Gebührenordnung für Tierärzte (GOT) legt für jede Leistung einen einfachen Satz fest. Praxen rechnen in der Regel zwischen dem ' +
            'einfachen und dem dreifachen Satz ab. Viele Preisseiten erklären genau das und nennen keine Beispiele in Euro.',
          'Wenn ein Betrag dasteht, ist es oft die Notdienstgebühr von 50 Euro netto oder das Wegegeld für Hausbesuche. Diese Beträge ' +
            'stehen fest in der Gebührenordnung.',
        ],
      },
      {
        h2: 'Impfung und Untersuchung reichen für den Anfang',
        absaetze: [
          'Britische Tierhalter fragen am häufigsten nach Impfungen, der normalen Untersuchung und Mitteln gegen Flöhe und Würmer. Eine Praxis kann ' +
            'mit diesen drei Punkten beginnen und Spannen angeben, dazu, was im Preis enthalten ist und was ihn erhöht.',
          'Die Preise müssen gepflegt werden. Einige der Seiten, die wir gelesen haben, nannten noch Beträge aus der alten Gebührenordnung, ' +
            'die bis November 2022 galt.',
        ],
      },
      {
        h2: 'Mehr Klicks auf die Buchung, aber auch mehr Fragen nach Kosten',
        absaetze: [
          'Die US-Agentur Digital Empathy hat 2026 rund 4.400 Besuche auf den Preisseiten von 13 Praxen ausgewertet. Wer Preise gesehen hatte, ' +
            'klickte etwa doppelt so oft auf Buchen oder Anrufen wie andere Besucher. Anrufe zu Kosten wurden bei diesen Praxen nicht weniger, ' +
            'sie bekamen sogar mehr davon. Berichtet hat das Today’s Veterinary Business im Dezember 2026.',
          'Digital Empathy verkauft Praxis-Websites und sagt selbst, dass es kein kontrollierter Versuch war. Wer auf eine Preisseite geht, ' +
            'sucht vielleicht ohnehin schon eine Praxis.',
        ],
      },
      {
        h2: 'Großbritannien schreibt Preislisten vor, die Schweiz streitet darüber',
        absaetze: [
          'Große britische Praxisgruppen müssen seit dem 23. Dezember 2026 eine Preisliste auf ihrer Website zeigen, kleinere Praxen ab März 2027. ' +
            'Laut dem Tierärzteverband BVA darf sie höchstens einen Klick von der Startseite entfernt sein.',
          'In der Schweiz fand die Stiftung für Konsumentenschutz im April 2025 auf keiner von 30 Praxis-Websites Preise für Impfungen, Röntgen ' +
            'oder Untersuchungen und fordert eine Pflicht. Wir haben im Dezember 2026 auf mindestens zehn von 154 Schweizer Websites ' +
            'Behandlungspreise gefunden.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Schrecken Preise auf der Website neue Kunden ab?',
        antwort:
          'Dafür haben wir keinen Beleg gefunden. Auf 13 Praxis-Websites in den USA klickten Besucher, die Preise gesehen hatten, etwa doppelt so oft auf ' +
          'Buchen oder Anrufen wie andere (Digital Empathy, 2026). Die Agentur verkauft Praxis-Websites, und ein kontrollierter Versuch war es nicht. ' +
          'Fragen nach Kosten kamen bei diesen Praxen am Telefon häufiger vor.',
      },
      {
        frage: 'Darf eine Tierarztpraxis in Deutschland ihre Preise frei festlegen?',
        antwort:
          'Nur im Rahmen der Gebührenordnung. In der Regel liegt der Preis zwischen dem einfachen und dem dreifachen Satz, im Notdienst bis zum ' +
          'vierfachen. Medikamente, Material und Mehrwertsteuer kommen dazu. Was für die eigene Website gilt, klärt die Tierärztekammer.',
      },
      {
        frage: 'Warum nennen so wenige Praxen Preise?',
        antwort:
          'Dazu haben wir keine Umfrage aus Deutschland gefunden. Schweizer Praxen sagten dem Sender SRF im Februar 2025, der Preis hänge vom ' +
          'einzelnen Tier ab, zum Beispiel von der Narkose, und Vergleiche seien deshalb schwierig.',
      },
      {
        frage: 'Vergleichen Tierhalter Preise, bevor sie eine Praxis wählen?',
        antwort:
          'In Großbritannien haben das 18 Prozent getan, so die Wettbewerbsbehörde CMA im März 2025. Von denen, die mehrere Praxen in Betracht ' +
          'zogen, waren es 73 Prozent. Vergleichbare Zahlen aus Deutschland haben wir nicht gefunden.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxis-preise-online.mp4',
      hochformat: 'videos/tierarztpraxis-preise-online-4x5.mp4',
      poster: 'videos/tierarztpraxis-preise-online.png',
      titel: 'Preise von Tierarztpraxen im Internet in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Preise auf Praxis-Websites in Deutschland, Inhalt der Preisseiten, gesuchte Preise und Wege der Tierhalter in Großbritannien. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: BARRIEREN,
    kategorie: 1,
    kurzTitel: 'Barrierefreie Praxis-Websites in Zahlen',
    h1: 'Barrierefreie Praxis-Website: Was sagen die Zahlen?',
    titleTag: 'Barrierefreie Praxis-Website: Zahlen für Tierarztpraxen',
    description:
      'Welche Barrieren Websites von Tierarztpraxen haben und für wen das Barrierefreiheitsgesetz gilt. Acht Statistiken mit Quellen und eigener Auszählung.',
    definition:
      '62,2 Prozent der Praxis-Websites in Deutschland haben auf der Startseite mindestens eine messbare Barriere. Am häufigsten ist ein Link ' +
      'ohne lesbaren Namen, mit 51,5 Prozent (eigene Auszählung von 2.062 Websites, Dezember 2026).',
    lead:
      'Wer schlecht sieht oder keine Maus bedienen kann, lässt sich Websites oft vorlesen oder steuert sie mit der Tastatur. Diese Seite zeigt, ' +
      'was auf Praxis-Websites dabei stört.',
    statistiken: [
      'barrieren-praxis-startseiten',
      'barrieren-praxis-startseiten-dach',
      'barrieren-tierkliniken-usa',
      'barrieren-startseiten-weltweit',
      'fehler-startseite-haustier-websites',
      'onlineshops-tastatur-deutschland',
      'abbruch-barrieren-alter',
      'schwerbehinderung-alter-deutschland',
    ],
    abschnitte: [
      {
        h2: 'Oft fehlt nur der Name am Logo oder am Symbol',
        absaetze: [
          'In unserer Stichprobe waren die Links ohne Namen häufig Logos, Bilder aus einer Galerie oder Symbole für soziale Netzwerke. Ein ' +
            'Vorleseprogramm sagt dort nur „Link“ oder liest die Adresse vor. Eine kurze Beschreibung am Bild behebt das, zum Beispiel ' +
            '„Zur Startseite“ oder „Praxis auf Instagram“.',
          'Von den Praxis-Websites mit Eingabefeldern auf der Startseite haben 19,3 Prozent mindestens ein Feld ohne Beschriftung. Ein grauer ' +
            'Hinweistext im Feld zählt nicht als Beschriftung, denn er verschwindet beim Tippen.',
        ],
      },
      {
        h2: 'Für wen das Barrierefreiheitsstärkungsgesetz gilt',
        absaetze: [
          'Das Gesetz gilt in Deutschland seit dem 28. Juni 2025. Es erfasst Dienstleistungen, die Verbraucher online in Anspruch nehmen, und die Leitlinien ' +
            'des Bundes nennen die Buchung von Terminen als Beispiel. Eine Website, die nur informiert, fällt nach Auffassung der ' +
            'Bundesfachstelle Barrierefreiheit eher nicht darunter.',
          'Ausgenommen sind Betriebe mit weniger als zehn Beschäftigten, wenn Umsatz oder Bilanzsumme höchstens zwei Millionen Euro im Jahr ' +
            'betragen. So beschreibt es die Bayerische Landesärztekammer für Arztpraxen. Eine Auskunft eigens für Tierarztpraxen haben wir nicht ' +
            'gefunden. Kleinstunternehmen berät die Bundesfachstelle kostenlos. Diese Seite ersetzt keine Rechtsberatung.',
        ],
      },
      {
        h2: 'Nur wenige Praxen verlinken eine Erklärung',
        absaetze: [
          '5,3 Prozent der Praxis-Websites in Deutschland verlinken auf der Startseite eine Seite zur Barrierefreiheit. Rund vier von zehn dieser ' +
            'Links stehen auf Websites einer einzigen Praxisgruppe. In Österreich sind es 4,0 Prozent, in der Schweiz haben wir keinen ' +
            'solchen Link gefunden.',
          'Ein Zusatzprogramm, mit dem Besucher etwa die Schrift vergrößern, haben wir bei 1,6 Prozent der deutschen Websites erkannt.',
        ],
      },
      {
        h2: 'Die eigene Website in fünf Minuten prüfen',
        absaetze: [
          'Öffnen Sie die Startseite am Computer und drücken Sie mehrmals die Tabulatortaste. Man sollte immer sehen, wo man gerade ist, und bis zur ' +
            'Terminbuchung kommen. Vergrößern Sie die Seite danach am Handy mit zwei Fingern. Den Rest zeigt ein kostenloses Prüfwerkzeug wie ' +
            'WAVE von WebAIM.',
          'Wir haben unsere eigenen Seiten mit demselben Skript geprüft und keinen der fünf Punkte aus der ersten Statistik gefunden. Ein vollständiger Test ' +
            'ist das nicht.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Was ist ein Alternativtext?',
        antwort:
          'Eine kurze Beschreibung im Quelltext eines Bildes, die Vorleseprogramme statt des Bildes ausgeben. Auf 17,3 Prozent der ' +
          'Praxis-Websites in Deutschland fehlt sie bei mindestens einem Bild der Startseite (eigene Auszählung, Dezember 2026). Reine ' +
          'Schmuckbilder bekommen einen leeren Alternativtext, dann werden sie übersprungen.',
      },
      {
        frage: 'Findet ein automatischer Test alle Barrieren?',
        antwort:
          'Nein. WebAIM weist selbst darauf hin, dass eine Seite ohne gefundene Fehler nicht barrierefrei sein muss. Ob die Tastatur ausreicht oder ' +
          'eine Bildbeschreibung stimmt, muss ein Mensch prüfen.',
      },
      {
        frage: 'Sind Praxis-Websites schlechter als andere?',
        antwort:
          'Das lässt sich mit den vorhandenen Zahlen nicht sagen. WebAIM misst anders als wir und trennt Praxen nicht von anderen ' +
          'Haustier-Seiten. Diese liegen mit 61,1 Fehlern je Startseite etwas über dem Schnitt von 56,1 (Februar 2026).',
      },
    ],
    video: {
      datei: 'videos/barrierefreie-praxis-website.mp4',
      hochformat: 'videos/barrierefreie-praxis-website-4x5.mp4',
      poster: 'videos/barrierefreie-praxis-website.png',
      titel: 'Barrierefreie Praxis-Websites in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Barrieren auf Praxis-Websites in Deutschland, häufigste Barrieren weltweit, Onlineshops ohne Maus, Abbrüche nach Alter. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: TELEFON,
    kategorie: 2,
    kurzTitel: 'Telefon in der Tierarztpraxis in Zahlen',
    h1: 'Telefon in der Tierarztpraxis: Was sagen die Zahlen?',
    titleTag: 'Telefon in der Tierarztpraxis: Anrufe und KI in Zahlen',
    description:
      'Warum Tierhalter anrufen, wann niemand abnimmt und wie viele Praxen KI am Telefon nutzen. Acht Statistiken mit Quellen und eigener Auszählung.',
    definition:
      'In gut einem Drittel der Anrufe bei Tierarztpraxen geht es um Termine (35,6 Prozent, USA, 2026). Auf 51,9 Prozent der ' +
      'Praxis-Websites in Deutschland lässt sich die Telefonnummer am Handy antippen (eigene Auszählung, Dezember 2026).',
    lead:
      'Gemessene Zahlen zu Anrufen in deutschen Tierarztpraxen haben wir nicht gefunden. Die Anrufdaten auf dieser Seite kommen deshalb aus ' +
      'den USA, zwei Umfragen betreffen deutsche Arztpraxen. Das steht jeweils dabei.',
    statistiken: [
      'anrufgruende-tierarztpraxis-usa',
      'anrufe-uhrzeit-weitergabe-usa',
      'anrufe-termin-ergebnis-usa',
      'telefonnummer-antippen-dach',
      'telefonnummer-startseite-deutschland',
      'arztpraxen-telefon-unzufrieden',
      'ki-telefon-arztpraxen',
      'ki-stimme-akzeptanz-oesterreich',
    ],
    abschnitte: [
      {
        h2: 'Montags und gegen 11 Uhr klingelt es am häufigsten',
        absaetze: [
          'Auf den Montag entfielen 21,3 Prozent der Anrufe einer Woche, auf den Sonntag 1,4 Prozent. Die Stunde ab 11 Uhr war mit 13,0 Prozent ' +
            'die stärkste des Tages. Eine mittlere Praxis bekam 35 Anrufe je Werktag, an jedem zehnten Praxistag waren es über 162. Die ' +
            'Zahlen stammen von PupPilot aus den USA.',
          'Am schlechtesten erreichbar war das Team aber erst um 13 Uhr. Den Grund nennt die Auswertung nicht.',
        ],
      },
      {
        h2: 'Neue Kunden bekommen seltener einen Termin',
        absaetze: [
          'Bestandskunden buchten in rund 80 Prozent der passenden Anrufe einen Termin, neue Kunden in weniger als der Hälfte. ' +
            '69.227 Anrufer wollten 2025 einen Termin und bekamen keinen. Weniger als zwei Prozent von ihnen wurden zurückgerufen, schreibt ' +
            'Patient Prism.',
        ],
      },
      {
        h2: 'Für „30 bis 50 Prozent verlorene Anrufe“ fehlt der Beleg',
        absaetze: [
          'Anbieter von Telefonassistenten schreiben, in deutschen Tierarztpraxen gingen 30 bis 50 Prozent der Anrufe verloren. Sie berufen sich ' +
            'auf Branchenerhebungen, nennen aber keine. Wir haben keine Messung gefunden, die das belegt, und führen die Zahl ' +
            'deshalb nicht.',
          'Die eigene Quote steht in der Anrufliste der Telefonanlage. Vier Wochen reichen für einen ersten Eindruck.',
        ],
      },
      {
        h2: 'Eine KI am Telefon muss sich vorstellen',
        absaetze: [
          'Seit dem 2. August 2026 müssen Anrufer in der EU spätestens zu Beginn des Gesprächs erfahren, dass sie mit einer KI sprechen. ' +
            'Das steht in Artikel 50 der KI-Verordnung und gilt, wenn es nicht ohnehin offensichtlich ist.',
          'In der Umfrage aus Österreich war das 83 Prozent der Befragten wichtig. 78 Prozent würden sich von einer KI-Stimme helfen lassen, wenn ' +
            'sie rund um die Uhr und ohne Warten erreichbar ist. Für 67 Prozent zählt, dass sie zu einem Menschen wechseln können.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Anrufe bekommt eine Tierarztpraxis am Tag?',
        antwort:
          'In den USA waren es 2026 im Mittel 35 Anrufe je Werktag (Median, Praxen mit dem Telefonassistenten von PupPilot). Die Spanne ist ' +
          'groß: Die mittlere Hälfte der Praxistage lag zwischen 14 und 106 Anrufen. Für Deutschland haben wir keine gemessene Zahl gefunden.',
      },
      {
        frage: 'Legen Tierhalter auf, wenn eine KI abnimmt?',
        antwort:
          'Selten, jedenfalls bei Praxen in den USA. Dort legten 1,06 Prozent der Anrufer wortlos auf, 98,9 Prozent sprachen mit dem Assistenten. Ob sie ' +
          'damit zufrieden waren, wurde nicht gefragt. Die Zahlen kommen vom Anbieter PupPilot.',
      },
      {
        frage: 'Wie viele Tierarztpraxen nennen eigene Telefonzeiten?',
        antwort:
          'Rund 3 Prozent der deutschen Praxis-Websites nennen auf der Startseite eigene Zeiten für Anrufe (eigene Auszählung, Dezember 2026). Zeiten auf ' +
          'Unterseiten sind nicht mitgezählt.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxis-telefon.mp4',
      hochformat: 'videos/tierarztpraxis-telefon-4x5.mp4',
      poster: 'videos/tierarztpraxis-telefon.png',
      titel: 'Telefon in der Tierarztpraxis in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Gründe für Anrufe, Ergebnis von 100 Anrufen, Telefonnummern zum Antippen auf Praxis-Websites in Deutschland, Österreich und der Schweiz, KI in deutschen Arztpraxen. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: NOTDIENST,
    kategorie: 10,
    kurzTitel: 'Tierärztlicher Notdienst in Zahlen',
    h1: 'Tierärztlicher Notdienst: Was sagen die Zahlen?',
    titleTag: 'Tierärztlicher Notdienst in Zahlen: Fälle und Nummern',
    description:
      'Wie dringend Notdienstfälle wirklich sind, welche Bundesländer eine zentrale Nummer haben und wie Praxen darauf hinweisen. Acht Statistiken mit Quellen.',
    definition:
      '54,7 Prozent der Hunde und Katzen im Notdienst einer Berliner Praxis waren keine Notfälle (4.579 Besuche, 2021). Drei von vier ' +
      'Praxis-Websites in Deutschland nennen den Notfall auf der Startseite, 12,0 Prozent verlinken direkt einen Notdienst, eine Kammer ' +
      'oder eine andere Klinik (eigene Auszählung, Dezember 2026).',
    lead:
      'Eine bundesweite Nummer für den tierärztlichen Notdienst gibt es nicht. Sieben Bundesländer haben eine Nummer für das ganze Land, in ' +
      'den anderen hängt es vom Kreis oder von der Region ab.',
    statistiken: [
      'notdienst-dringlichkeit-berlin',
      'notdienst-hunde-katzen',
      'notdienst-hinweis-dach',
      'notdienst-verweise-deutschland',
      'notdienst-anrufe-thueringen',
      'notfallanrufe-tageszeit-usa',
      'niemand-geht-ans-telefon-usa',
      'videoberatung-notfall-usa',
    ],
    abschnitte: [
      {
        h2: 'Sieben Bundesländer haben eine zentrale Notdienstnummer',
        absaetze: [
          'Brandenburg, Mecklenburg-Vorpommern, Sachsen und das Saarland nutzen dieselbe kostenpflichtige Nummer, 01805 84 37 36. Im Saarland ' +
            'gilt sie nur am Wochenende und an Feiertagen von 8 bis 22 Uhr. Hamburg, Schleswig-Holstein und Thüringen haben eigene ' +
            'Nummern. Das zeigt die Übersicht des Thieme Verlags vom März 2026.',
          'Sachsen-Anhalt zeigt auf einem Portal der Tierärztekammer, welche Praxis Dienst hat. In Bayern, Baden-Württemberg, Hessen, Niedersachsen, ' +
            'Nordrhein-Westfalen und Rheinland-Pfalz ist der Notdienst je Kreis oder Region geregelt. Berlin und Bremen veröffentlichen ' +
            'Listen auf den Websites der Kammern.',
        ],
      },
      {
        h2: 'Weniger Tierkliniken mit Dienst rund um die Uhr',
        absaetze: [
          'Wer sich Tierärztliche Klinik nennt, muss einen Notdienst rund um die Uhr anbieten. In zehn Jahren sank ihre Zahl von über 300 ' +
            'auf knapp 130, schreibt das Deutsche Tierärzteblatt im Februar 2025. Viele Häuser haben nicht geschlossen. Sie tragen ' +
            'einen anderen Namen und bieten weniger Notdienst an.',
        ],
      },
      {
        h2: 'An Sonn- und Feiertagen ist am meisten los',
        absaetze: [
          'In der Berliner Praxis kamen an Feiertagen im Schnitt 33 Tiere am Tag in den Notdienst, sonntags 27 und samstags 20. Montags bis ' +
            'freitags waren es 6 bis 8, dann begann der Notdienst aber erst um 19 Uhr.',
          'Der häufigste Grund waren Magen-Darm-Beschwerden mit 31,2 Prozent. Vergiftungen sowie Beschwerden an Muskeln und Gelenken folgten mit ' +
            'je 11,4 Prozent.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Welche Nummer hat der tierärztliche Notdienst?',
        antwort:
          'Das hängt vom Bundesland ab. In Brandenburg, Mecklenburg-Vorpommern, Sachsen und im Saarland gilt 01805 84 37 36 (kostenpflichtig). Hamburg, ' +
          'Schleswig-Holstein und Thüringen haben eigene Nummern. In den übrigen Ländern hilft die Ansage der eigenen Praxis oder die Website der ' +
          'Tierärztekammer weiter.',
      },
      {
        frage: 'Was kostet der tierärztliche Notdienst?',
        antwort:
          'Im Notdienst gilt der zweifache bis vierfache Satz der Gebührenordnung, dazu kommt eine Notdienstgebühr von 50 Euro ohne Umsatzsteuer. Das gilt ' +
          'nachts von 18 bis 8 Uhr, am Wochenende und an Feiertagen (§ 4 GOT).',
      },
      {
        frage: 'Wie viele Fälle im Notdienst sind echte Notfälle?',
        antwort:
          'In einer Berliner Praxis waren es 2021 rund 45 Prozent. Bei Katzen lag der Anteil mit 55,6 Prozent höher als bei Hunden mit 40,8 Prozent. ' +
          'Bundesweite Zahlen haben wir nicht gefunden.',
      },
    ],
    video: {
      datei: 'videos/tierarzt-notdienst.mp4',
      hochformat: 'videos/tierarzt-notdienst-4x5.mp4',
      poster: 'videos/tierarzt-notdienst.png',
      titel: 'Tierärztlicher Notdienst in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Dringlichkeit der Fälle in einer Berliner Praxis, Hunde und Katzen im Vergleich, Hinweise auf Praxis-Websites in Deutschland, Österreich und der Schweiz, Anrufe bei der zentralen Nummer in Thüringen. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: ONLINEKAUF,
    kategorie: 13,
    kurzTitel: 'Futter und Medikamente online kaufen in Zahlen',
    h1: 'Futter und Medikamente fürs Tier online kaufen: Was sagen die Zahlen?',
    titleTag: 'Tierbedarf online kaufen: Futter und Medikamente',
    description:
      'Wie viele Tierhalter online kaufen, welche Tierarztpraxen einen Shop verlinken und was beim Versand von Medikamenten gilt. Acht Statistiken mit Quellen.',
    definition:
      '41 Prozent der befragten Tierhalter in Deutschland kaufen überwiegend online ein, 45 Prozent überwiegend im Geschäft (Haustier-Studie ' +
      '2026/2027). 5,8 Prozent der Tierarztpraxen mit Website verlinken auf der Startseite einen Shop (eigene Auszählung, Dezember 2026).',
    lead:
      'In der Schweiz verlinken fast viermal so viele Praxen einen Shop wie in Deutschland. Zum Kauf von Tiermedikamenten im Internet ' +
      'haben wir für Deutschland keine Umfrage gefunden. Die Zahlen dazu stammen aus den USA, wo andere Regeln gelten.',
    statistiken: [
      'einkauf-online-oder-geschaeft',
      'shop-verweise-dach',
      'shop-verweise-deutschland',
      'wuensche-zoofachmarkt',
      'ki-beim-einkauf',
      'futterkauf-belgien',
      'medikamente-kaufort-usa',
      'rezept-apotheke-usa',
    ],
    abschnitte: [
      {
        h2: 'Seit 2026 dürfen Praxen Medikamente im Einzelfall verschicken',
        absaetze: [
          'Der Versand verschreibungspflichtiger Tierarzneimittel ist in Deutschland grundsätzlich verboten. Seit dem 1. Januar 2026 ' +
            'nennt § 44a des Tierarzneimittelgesetzes Ausnahmen. Apotheken mit Versanderlaubnis dürfen Mittel verschicken, die nur für ' +
            'Tiere zugelassen sind, die nicht der Gewinnung von Lebensmitteln dienen.',
          'Tierärzte dürfen im Einzelfall an Halter von Tieren versenden, die sie selbst behandeln. Erlaubt ist nur die Menge für eine ' +
            'kurzfristige Weiterbehandlung. Das Rezept müssen sie vorher selbst ausgestellt haben. Auch hier gilt: keine Tiere, die ' +
            'Lebensmittel liefern.',
        ],
      },
      {
        h2: '698 Händler stehen im amtlichen Register',
        absaetze: [
          'Tierarzneimittel ohne Rezept dürfen gemeldete Händler und Apotheken online verkaufen. Das Bundesamt für Verbraucherschutz und ' +
            'Lebensmittelsicherheit (BVL) führt sie in einem Register, am 30. Dezember 2026 waren es 698.',
          'Zu erkennen sind sie am EU-Logo auf der Website. Ein Klick darauf muss zum Eintrag beim BVL führen. Fehlt das Logo, rät das ' +
            'Amt vom Kauf ab.',
        ],
      },
      {
        h2: 'Britische Praxen müssen künftig auf das Rezept hinweisen',
        absaetze: [
          'Über 70 Prozent der britischen Tierhalter kaufen Dauermedikamente in der Praxis, obwohl viele online 200 Pfund und mehr im Jahr ' +
            'sparen könnten. Das schreibt die Wettbewerbsbehörde CMA im März 2026. Praxen müssen Tierhaltern künftig sagen, dass sie ein ' +
            'Rezept bekommen können. Die Gebühr dafür ist auf 21 Pfund für das erste Medikament begrenzt.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Darf man Medikamente für Hund und Katze online kaufen?',
        antwort:
          'Mittel ohne Rezept ja, bei Händlern und Apotheken im Register des BVL. Verschreibungspflichtige Mittel dürfen nur Apotheken mit ' +
          'Versanderlaubnis verschicken und im Einzelfall die behandelnde Tierarztpraxis (§ 44a TAMG, seit 1. Januar 2026).',
      },
      {
        frage: 'Woran erkennt man eine zugelassene Online-Apotheke für Tiere?',
        antwort:
          'Am EU-Logo auf der Website. Es muss beim Anklicken zum Eintrag im Händlerregister des BVL führen, und die Adresse dort sollte zum ' +
          'Shop passen.',
      },
      {
        frage: 'Haben Tierarztpraxen einen eigenen Onlineshop?',
        antwort:
          'Wenige. 120 von 2.062 Praxis-Websites in Deutschland verlinken auf der Startseite einen Shop, 82 davon den eines bekannten ' +
          'Händlers oder Futterherstellers. In der Schweiz sind es 35 von 154 Websites.',
      },
    ],
    video: {
      datei: 'videos/tierbedarf-online.mp4',
      hochformat: 'videos/tierbedarf-online-4x5.mp4',
      poster: 'videos/tierbedarf-online.png',
      titel: 'Futter und Medikamente fürs Tier online kaufen',
      beschreibung:
        'Animierte Balken in vier Szenen: Einkauf online oder im Geschäft, Shop-Links auf Praxis-Websites in Deutschland, Österreich und der Schweiz, Futterkauf in Belgien, Medikamentenkauf in den USA. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: BEZAHLEN,
    kategorie: 1,
    kurzTitel: 'Bezahlen beim Tierarzt in Zahlen',
    h1: 'Bezahlen beim Tierarzt: Karte, bar oder in Raten?',
    titleTag: 'Tierarzt bezahlen: Karte, bar oder Raten? Die Zahlen',
    description:
      'Welche Zahlungswege Tierarztpraxen auf ihrer Website nennen, wie oft Raten möglich sind und wie Kunden zahlen. Acht Statistiken mit Quellen und CSV.',
    definition:
      '22,8 Prozent der Tierarztpraxen mit Website in Deutschland nennen dort Karte oder Bargeld als Zahlungsweg. 3,6 Prozent bieten Raten ' +
      'oder eine Finanzierung an (eigene Auszählung von 2.062 Websites, Dezember 2026).',
    lead:
      'Bei den übrigen Websites haben wir auf der Startseite und den Seiten zu Kosten oder Praxis nichts dazu gefunden. Dort hilft nur ' +
      'die Frage am Telefon. Die Zahlen zu Raten im Gespräch stammen aus den USA, für Deutschland haben wir keine gefunden.',
    statistiken: [
      'zahlungswege-praxen-deutschland',
      'zahlungswege-praxen-dach',
      'zahlungsmittel-100-bis-500-euro',
      'bargeld-anteil-deutschland',
      'tierarztkosten-sorgen-deutschland',
      'ratenzahlung-tieraerzte-usa',
      'ratenzahlung-tierhalter-usa',
      'ratenzahlung-websites-usa',
    ],
    abschnitte: [
      {
        h2: 'Manche Praxen nehmen kein Bargeld mehr',
        absaetze: [
          '29 der 2.062 deutschen Websites schließen Barzahlung aus. 10 davon gehören zu zwei Ketten. Bei weiteren Praxen steht das ' +
            'Gegenteil: nur bar oder mit Girocard, keine Kreditkarte.',
          'Wer mit einer Debitkarte von Visa oder Mastercard zahlt, sollte vorher fragen. Einzelne Praxen nehmen nur die Girocard und ' +
            'schreiben das ausdrücklich dazu.',
        ],
      },
      {
        h2: 'Raten laufen oft über einen Dienstleister',
        absaetze: [
          'Auf 75 deutschen Websites stehen Raten oder eine Finanzierung, 14 schließen Raten aus. Häufig rechnet dann ein ' +
            'Abrechnungsdienst ab, der vorher die Bonität prüft. Viele Praxen wollen vor der Behandlung gefragt werden.',
        ],
      },
      {
        h2: 'Großbritannien verlangt Preislisten im Internet',
        absaetze: [
          'Die britische Wettbewerbsbehörde CMA fand auf weniger als 40 Prozent der Praxis-Websites Preise. Seit dem 23. Dezember 2026 ' +
            'müssen große Praxisgruppen eine Preisliste auf ihre Website stellen, kleinere folgen im März 2027.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Kann man beim Tierarzt mit Karte zahlen?',
        antwort:
          'In vielen Praxen ja. Auf 427 von 2.062 Praxis-Websites in Deutschland steht Kartenzahlung, meist mit Girocard. Nicht jede ' +
          'dieser Praxen nimmt auch Kreditkarten. Steht nichts auf der Website, hilft ein Anruf vor dem Termin.',
      },
      {
        frage: 'Kann man die Tierarztrechnung in Raten zahlen?',
        antwort:
          'In manchen Praxen. 75 von 2.062 deutschen Praxis-Websites nennen Raten oder eine Finanzierung, oft über einen ' +
          'Abrechnungsdienst und nach einer Bonitätsprüfung. Gefragt werden sollte vor der Behandlung.',
      },
      {
        frage: 'Was gehört zum Thema Bezahlen auf die Website einer Praxis?',
        antwort:
          'Welche Karten die Praxis nimmt, ob Bargeld geht, wann die Rechnung fällig ist und ob es Raten gibt. Ein kurzer Absatz unter ' +
          'den häufigen Fragen reicht. Auch ein Nein zu Raten hilft Tierhaltern vor dem Termin.',
      },
    ],
    video: {
      datei: 'videos/tierarzt-bezahlen.mp4',
      hochformat: 'videos/tierarzt-bezahlen-4x5.mp4',
      poster: 'videos/tierarzt-bezahlen.png',
      titel: 'Bezahlen beim Tierarzt: Karte, bar oder Raten?',
      beschreibung:
        'Animierte Balken in vier Szenen: Zahlungswege auf Praxis-Websites, Vergleich von Deutschland, Österreich und der Schweiz, Bargeldanteil seit 2008, Zahlungsmittel bei 100 bis 500 Euro. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: TIERHALTER_KI,
    kategorie: 4,
    kurzTitel: 'Tierhalter und KI in Zahlen',
    h1: 'Wie viele Tierhalter fragen zuerst ChatGPT?',
    titleTag: 'Tierhalter und KI: ChatGPT oder Tierarzt? Die Zahlen',
    description:
      'Wie viele Tierhalter ChatGPT zu ihrem Tier befragen, was sie fragen und wem sie vertrauen. Acht Statistiken von 2026 mit Quellen und CSV.',
    definition:
      'In Deutschland fragen 6 Prozent der Hunde- und Katzenhalter bei Krankheitssymptomen zuerst eine KI wie ChatGPT, 61 Prozent ' +
      'zuerst die Tierarztpraxis (Uelzener, Oktober 2026).',
    lead:
      'Schon einmal eine KI zu ihrem Tier befragt haben deutlich mehr. Alle Umfragen auf dieser Seite sind 2026 erschienen. Sie kommen aus ' +
      'Deutschland, Europa, Großbritannien und den USA und stellen verschiedene Fragen.',
    statistiken: [
      'ki-nutzung-tierhalter-dach',
      'ki-themen-tierhalter',
      'ki-vertrauen-quellen-tierhalter',
      'chatgpt-gegen-tierarzt-blindtest',
      'ki-bedenken-tierhalter',
      'ki-nutzung-tierhalter-alter',
      'ki-gegen-praxis-usa',
      'ki-ratquelle-grossbritannien',
    ],
    abschnitte: [
      {
        h2: 'Warum die Umfragen zwischen 6 und 58 Prozent liegen',
        absaetze: [
          'Die 6 Prozent aus Deutschland gelten für die erste Anlaufstelle, wenn das Tier krank wirkt. Die 10 Prozent aus Großbritannien ' +
            'nennen KI als Quelle für Rat zur Haltung. In den USA haben 36 Prozent der Hunde- und Katzenhalter KI schon für ihr Tier ' +
            'genutzt. Diagramm und Quelle zu den 6 Prozent stehen auf unserer Seite zur Tierarzt-Suche im Internet.',
          'Die 58 Prozent aus Deutschland, Österreich und der Schweiz zählen jeden, der es mindestens einmal ausprobiert hat. Befragt ' +
            'wurden dort Kunden eines Herstellers von GPS-Trackern, also Menschen, die ohnehin Technik für ihr Tier kaufen.',
        ],
      },
      {
        h2: 'Wer keine KI fragt, hat meist schon eine andere Quelle',
        absaetze: [
          '48 Prozent der von Weenect Befragten haben noch nie eine KI zu ihrem Tier gefragt. 42 Prozent von ihnen bevorzugen andere ' +
            'Quellen wie den Tierarzt oder Google. 37 Prozent vertrauen der KI nicht, 18 Prozent haben Bedenken beim Datenschutz.',
          'Unter 35-Jährige ohne KI-Nutzung sind besonders skeptisch: 59 Prozent von ihnen vertrauen der KI nicht. Ab 65 Jahren sind es ' +
            '32 Prozent.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Kann ChatGPT den Tierarzt ersetzen?',
        antwort:
          'Nein. Eine KI kann das Tier nicht untersuchen. In der Studie der Universität Edinburgh würden 94 Prozent der Teilnehmer einer KI ' +
          'keine Diagnose ohne Tierarzt anvertrauen. Ein Notfall gehört sofort in eine Praxis oder Klinik.',
      },
      {
        frage: 'Welche KI nutzen Tierhalter am häufigsten?',
        antwort:
          'ChatGPT. 55 Prozent der Tierhalter, die KI für ihr Tier nutzen, verwenden es. Gemini kommt auf 34 Prozent und Claude auf 14 ' +
          'Prozent (Weenect, September 2026, Kunden aus Europa).',
      },
      {
        frage: 'Schadet es dem Verhältnis zur Praxis, wenn Tierhalter KI nutzen?',
        antwort:
          'Eine US-Umfrage von 2026 spricht dagegen: 69 Prozent der KI-Nutzer mit Tierarzt sagten, KI habe das Verhältnis verbessert. ' +
          'Das ist ihre eigene Einschätzung, und mit Chewy war ein Unternehmen beteiligt, das selbst Tierarztpraxen betreibt. Zahlen aus ' +
          'Deutschland dazu haben wir nicht gefunden.',
      },
    ],
    video: {
      datei: 'videos/tierhalter-ki.mp4',
      hochformat: 'videos/tierhalter-ki-4x5.mp4',
      poster: 'videos/tierhalter-ki.png',
      titel: 'Tierhalter und KI: ChatGPT oder Tierarzt?',
      beschreibung:
        'Animierte Balken in vier Szenen: Nutzung von KI durch Tierhalter, häufigste Themen, wichtigste Quellen, Blindtest zwischen ChatGPT und einem Tierarzt. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: FACHWISSEN,
    kategorie: 11,
    kurzTitel: 'Fachwissen von Tierärzten in Zahlen',
    h1: 'Wo Tierärzte nachschlagen: Fachwissen in Zahlen',
    titleTag: 'Wo Tierärzte nachschlagen: Bücher, Studien, Google',
    description:
      'Welche Quellen Tierärzte nutzen, wie bekannt Leitlinien sind und wie viele Studien frei lesbar sind. Acht Statistiken mit Quellen und CSV.',
    definition:
      '63,3 Prozent der tiermedizinischen Fachartikel aus dem Jahr 2025 sind kostenlos im Volltext lesbar (eigene Abfrage in PubMed). ' +
      '82 Prozent der befragten Pferdetierärzte in Deutschland schlagen in Fachbüchern nach, wenn sie Antibiotika außerhalb der Zulassung einsetzen (2023/24).',
    lead:
      'Die Umfragen stammen aus Deutschland, den Niederlanden, Belgien und Großbritannien, eine lief weltweit. Einige sind älter als ' +
      'zehn Jahre, das Jahr steht deshalb bei jeder Zahl. Die Zahl der Fachartikel haben wir selbst in PubMed abgefragt.',
    statistiken: [
      'studien-frei-lesbar',
      'fachartikel-tiermedizin-jahr',
      'nachschlagen-pferdepraxis',
      'fachliteratur-deutschland',
      'fachwissen-quellen-niederlande',
      'leitlinie-nutzung-niederlande',
      'online-quellen-grossbritannien',
      'dosierung-quellen-exoten',
    ],
    abschnitte: [
      {
        h2: 'Zwei von drei Artikeln über Hunde und Katzen sind frei lesbar',
        absaetze: [
          'Aus dem Jahr 2025 verzeichnet PubMed 4.309 tiermedizinische Artikel über Hunde oder Katzen. 2.862 davon, also 66,4 Prozent, ' +
            'sind ohne Abo oder Bezahlung lesbar. Bei den Artikeln aus dem Jahr 2005 sind es 29,9 Prozent.',
          'In der PubMed-Suche gibt es dafür den Filter „Free full text“. Er zeigt nur Artikel, deren Volltext kostenlos ist.',
        ],
      },
      {
        h2: 'Gelesen werden vor allem Zusammenfassung und Fazit',
        absaetze: [
          'In der britischen Umfrage lasen mehr als 85 Prozent der Befragten die Zusammenfassung und das Fazit eines Fachartikels. Den ' +
            'Methodenteil lasen 29 Prozent der Tierärzte mit Patienten. Dort steht, wie viele Tiere untersucht wurden und ob es eine ' +
            'Vergleichsgruppe gab.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wen fragen Tierärzte bei schwierigen Fällen?',
        antwort:
          'Am liebsten Kollegen. Das ergab die Umfrage unter Tierärzten in Großbritannien (2015), Fachbücher standen dort an zweiter ' +
          'Stelle. Auch in der deutschen Umfrage von 2010 und 2011 holte sich die Mehrheit Rat bei Kollegen oder Vorgesetzten.',
      },
      {
        frage: 'Was ist evidenzbasierte Tiermedizin?',
        antwort:
          'Entscheidungen stützen sich dabei auf die besten verfügbaren Studien und auf die eigene klinische Erfahrung. In einer ' +
          'europäischen Umfrage unter 108 Schweinetierärzten (2023/24) kannten 68 Prozent den Begriff.',
      },
      {
        frage: 'Wie viele Tierärzte schlagen mit KI nach?',
        antwort:
          'Eine Umfrage, die KI direkt mit Fachbüchern und Leitlinien vergleicht, haben wir nicht gefunden. Zahlen dazu, wie Tierärzte ' +
          'KI insgesamt nutzen, stehen auf unserer Seite zu KI in der Tiermedizin.',
      },
    ],
    video: {
      datei: 'videos/tierarzt-fachwissen.mp4',
      hochformat: 'videos/tierarzt-fachwissen-4x5.mp4',
      poster: 'videos/tierarzt-fachwissen.png',
      titel: 'Wo Tierärzte nachschlagen',
      beschreibung:
        'Animierte Balken in vier Szenen: Anteil frei lesbarer Fachartikel seit 2005, Quellen für Dosierungen in der Pferdepraxis, Quellen für Neues in der Kardiologie, Nutzung einer Leitlinie. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: DATENSCHUTZ,
    kategorie: 6,
    kurzTitel: 'Datenschutz und IT-Sicherheit in Zahlen',
    h1: 'Datenschutz und IT-Sicherheit in Tierarztpraxen: die Zahlen',
    titleTag: 'Datenschutz und IT-Sicherheit in Tierarztpraxen: Zahlen',
    description:
      'Wie viele Praxis-Websites Google Analytics und Google-Schriften nutzen und was Arztpraxen über IT-Ausfall und Sicherheit sagen. Mit Quellen und CSV.',
    definition:
      '15,4 Prozent der Tierarztpraxen mit Website in Deutschland binden Google Analytics oder den Google Tag Manager ein, 89,5 Prozent ' +
      'verlinken auf der Startseite Hinweise zum Datenschutz (eigene Auszählung von 2.062 Websites, Dezember 2026).',
    lead:
      'Die Websites von Tierarztpraxen haben wir selbst ausgezählt. Zur IT-Sicherheit in Tierarztpraxen fanden wir keine Umfrage aus ' +
      'Deutschland. Als Vergleich stehen hier zwei Umfragen unter Arztpraxen.',
    statistiken: [
      'google-dienste-praxis-websites',
      'google-analytics-praxen-dach',
      'google-schriften-praxen-dach',
      'datenschutz-link-praxen-dach',
      'it-ausfall-arztpraxen',
      'it-sicherheitsrichtlinie-arztpraxen',
      'patientendaten-austausch-arztpraxen',
      'ki-datensorge-tierhalter-usa',
    ],
    abschnitte: [
      {
        h2: 'Fast jede fünfte Praxis mit Analytics nutzt nur die alte Kennung',
        absaetze: [
          'Google hat Universal Analytics, den Vorgänger von Google Analytics 4, im Juli 2024 endgültig abgeschaltet. Die alten Kennungen ' +
            'beginnen mit „UA-“. Von den 318 deutschen Praxis-Websites mit Analytics oder Tag Manager tragen 60 nur eine solche Kennung.',
          'Diese Praxen sehen in ihrer Statistik vermutlich keine neuen Besuche mehr, der Browser der Besucher lädt das Skript aber ' +
            'weiter. In Einzelfällen kann eine alte Kennung bei Google mit einer neuen verbunden sein, das ist von außen nicht zu sehen.',
        ],
      },
      {
        h2: 'Was ein Test in 25 Arztpraxen ergab',
        absaetze: [
          'Der Verband der Versicherer ließ im Herbst 2018 die IT von 25 Arztpraxen prüfen, die sich freiwillig gemeldet hatten. In 22 waren Passwörter leicht zu erraten oder ' +
            'fehlten. Alle sicherten ihre Daten mindestens wöchentlich, aber nur vier probierten aus, ob sich die Sicherung ' +
            'wiederherstellen lässt. Eine Praxis hatte ein schriftliches Notfallkonzept.',
          '25 Praxen sind zu wenig, um daraus einen Anteil für alle zu errechnen. Tierarztpraxen waren nicht dabei.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierarztpraxen werden Opfer eines Cyberangriffs?',
        antwort:
          'Für Deutschland haben wir keine Zahl gefunden. Der US-Verband AVMA nennt rund 11.000 Praxen im Jahr, ohne die Rechnung ' +
          'offenzulegen. Bekannt ist die Zahl aus Vorträgen eines Anbieters für Datensicherheit.',
      },
      {
        frage: 'Wie viele Arztpraxen hatten schon einen IT-Sicherheitsvorfall?',
        antwort:
          'In der Umfrage des BSI von 2023 war jede zehnte der rund 1.600 Arztpraxen schon mindestens einmal betroffen.',
      },
      {
        frage: 'Wie viele Tierarztpraxen haben ein Cookie-Banner?',
        antwort:
          'Das lässt sich mit unserer Methode nicht sicher zählen. Viele Website-Baukästen erzeugen das Banner erst im Browser, im ' +
          'Quelltext der Seite steht es dann nicht.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxis-datenschutz.mp4',
      hochformat: 'videos/tierarztpraxis-datenschutz-4x5.mp4',
      poster: 'videos/tierarztpraxis-datenschutz.png',
      titel: 'Datenschutz und IT-Sicherheit in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Google Analytics auf Praxis-Websites, Links zum Datenschutz, Folgen eines IT-Ausfalls in Arztpraxen, Austausch von Patientendaten zwischen Arztpraxen. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: MARKETING,
    kategorie: 13,
    kurzTitel: 'Marketing von Tierarztpraxen in Zahlen',
    h1: 'Marketing und Social Media von Tierarztpraxen in Zahlen',
    titleTag: 'Tierarztpraxis: Marketing und Social Media in Zahlen',
    description:
      'Wie viele Tierarztpraxen Social Media nutzen, wie viele auf ihrer Website Personal suchen und welche Werbung sie für wichtig halten. Mit Quellen und CSV.',
    definition:
      '31,7 Prozent der Tierarztpraxen mit Website in Deutschland verlinken dort mindestens ein soziales Netzwerk, 27,6 Prozent eine Seite ' +
      'oder einen Abschnitt für Stellenangebote (eigene Auszählung von 2.062 Websites, Dezember 2026).',
    lead:
      'Für Deutschland, Österreich und die Schweiz haben wir Praxis-Websites selbst ausgezählt. Umfragen zum Marketing von ' +
      'Tierarztpraxen fanden wir nur aus anderen Ländern.',
    statistiken: [
      'soziale-netzwerke-praxen',
      'soziale-netzwerke-anzahl',
      'stellenangebote-praxis-websites',
      'marketing-wichtigste-wege',
      'marketing-huerden-ungarn',
      'facebook-praxen-europa',
      'beschwerden-online-oesterreich',
      'tierhalter-posten-haustier',
    ],
    abschnitte: [
      {
        h2: 'Warum Umfrage und Auszählung verschiedene Werte liefern',
        absaetze: [
          'In der Umfrage von 2020 arbeiteten 43,1 Prozent der Kleintierärzte in Österreich in einer Praxis mit Facebook-Seite. In unserer ' +
            'Auszählung von 2026 verlinken 36,8 Prozent der österreichischen Praxis-Websites Facebook.',
          'Ein Rückgang lässt sich daraus nicht ablesen. Die Umfrage zählt Tierärzte, die Auszählung zählt Websites, und nicht jede ' +
            'Praxis verlinkt ihr Konto.',
        ],
      },
      {
        h2: 'Stellenangebote: Ketten zählen mit',
        absaetze: [
          'Standorte von AniCura verweisen auf die gemeinsame Stellenseite der Gruppe. In Deutschland sind das 42 der 569 Praxen mit einem ' +
            'solchen Link. Ob am einzelnen Standort eine Stelle frei ist, zeigt der Link nicht.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie reagieren Tierärzte auf Kritik im Internet?',
        antwort:
          'In Österreich besprachen 38,5 Prozent sie mit den Tierhaltern, wenn diese wiederkamen. 36,5 Prozent antworteten nach ' +
          'Möglichkeit auf jeden negativen Kommentar, 26,9 Prozent ignorierten ihn (52 Kleintierärzte, 2020, mehrere Antworten möglich).',
      },
      {
        frage: 'Welche Social-Media-Kanäle nutzen Tierarztpraxen in Deutschland?',
        antwort:
          'Auf den Websites am häufigsten verlinkt sind Facebook mit 26,5 Prozent und Instagram mit 21,7 Prozent. TikTok kommt auf ' +
          '0,9 Prozent (eigene Auszählung, Dezember 2026).',
      },
      {
        frage: 'Gewinnen Tierarztpraxen über Facebook neue Kunden?',
        antwort:
          'Eine Messung dazu haben wir nicht gefunden, nur Einschätzungen. In einer Umfrage von 2020 hielten 67,2 Prozent der ' +
          'Kleintierärzte in Dänemark Facebook für einen sehr wichtigen Weg zu neuen Kunden, in Großbritannien 54,0 und in Österreich 22,6 Prozent.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxis-marketing.mp4',
      hochformat: 'videos/tierarztpraxis-marketing-4x5.mp4',
      poster: 'videos/tierarztpraxis-marketing.png',
      titel: 'Marketing von Tierarztpraxen in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: soziale Netzwerke auf Praxis-Websites, Stellenangebote auf Praxis-Websites, wichtigste Werbewege in Nordamerika, Gründe für Beschwerden im Internet. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 27,
    },
  },
  {
    slug: FORTBILDUNG,
    kategorie: 14,
    kurzTitel: 'Fortbildung für Tierärzte in Zahlen',
    h1: 'Fortbildung für Tierärzte: online oder vor Ort, in Zahlen',
    titleTag: 'Tierärzte-Fortbildung in Zahlen: online oder vor Ort',
    description:
      'Wie viele Fortbildungen für Tierärzte online stattfinden, wie viele Stunden sie investieren und wo sie sich informieren. Mit Quellen und CSV.',
    definition:
      'Im Fortbildungskalender der Österreichischen Tierärztekammer sind 46,6 Prozent der 461 Einträge für 2026 reine Online-Angebote. ' +
      'Der höchste Wert seit 2020 stammt aus dem Pandemiejahr 2021 mit 58,7 Prozent (eigene Auszählung, Dezember 2026).',
    lead:
      'Tierärzte in Europa bilden sich nach eigener Angabe im Schnitt 47 Stunden im Jahr fort. Für das Angebot haben wir drei ' +
      'Fortbildungskalender aus Deutschland, Österreich und der Schweiz ausgezählt.',
    statistiken: [
      'fortbildung-online-oesterreich',
      'fortbildungskalender-2027',
      'fortbildungsstunden-europa',
      'internet-beruflich-tieraerzte',
      'infoquellen-neue-produkte',
      'fortbildung-format-grossbritannien',
      'fortbildung-nutztier-oesterreich',
      'fortbildung-format-weltweit',
    ],
    abschnitte: [
      {
        h2: 'Der Online-Anteil sank, weil Präsenztermine zurückkamen',
        absaetze: [
          'Im österreichischen Kalender standen 2021 noch 169 Termine vor Ort, 2025 waren es 348. Die Zahl der Online-Angebote blieb ' +
            'mit 243 und 233 fast gleich.',
          '2026 gab es weniger Einträge als im Jahr davor, nämlich 461 statt 597. Vor Ort fiel die Zahl von 348 auf 241, ' +
            'online von 233 auf 215.',
        ],
      },
      {
        h2: 'Was die Kalender nicht zeigen',
        absaetze: [
          'Ein Eintrag kann ein Abendvortrag oder ein Lehrgang über ein ganzes Jahr sein. Beide zählen gleich. Wie viele Tierärzte ' +
            'teilnehmen, steht in keinem der drei Kalender.',
          'Eine neuere Umfrage dazu, wie sich Tierärzte in Deutschland informieren, haben wir bei der Suche am 30.12.2026 nicht gefunden. ' +
            'Die beiden deutschen Befragungen auf dieser Seite sind von 2019.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Stunden bilden sich Tierärzte im Jahr fort?',
        antwort:
          'Im europäischen Schnitt 47 Stunden nach eigener Angabe (FVE, Anfang 2026). 23 Prozent der Befragten kommen auf höchstens ' +
          '20 Stunden, 27 Prozent auf mehr als 50.',
      },
      {
        frage: 'Lernen Tierärzte lieber online oder vor Ort?',
        antwort:
          'Das hängt von der Umfrage ab. In Großbritannien nannten 2024 47 Prozent Videos auf Abruf, Auftraggeber war aber ein Anbieter ' +
          'von Online-Kursen. Nutztierärzte in Österreich besuchten Präsenzveranstaltungen häufiger, die Umfrage lief vor der Pandemie.',
      },
    ],
    video: {
      datei: 'videos/tieraerzte-fortbildung.mp4',
      hochformat: 'videos/tieraerzte-fortbildung-4x5.mp4',
      poster: 'videos/tieraerzte-fortbildung.png',
      titel: 'Fortbildung für Tierärzte in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Online-Anteil im österreichischen Fortbildungskalender 2020 bis 2026, kommende Termine in drei Kalendern, Fortbildungsstunden in Europa, Internetnutzung im Beruf. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 28,
    },
  },
  {
    slug: SUCHE,
    kategorie: 10,
    kurzTitel: 'Tierarzt-Suche im Internet in Zahlen',
    h1: 'Tierarzt-Suche im Internet: Suchmaschine, KI und Karteneinträge in Zahlen',
    titleTag: 'Tierarzt-Suche im Internet: Google, KI, Karten in Zahlen',
    description:
      'Wo Tierhalter zuerst nachsehen, wie viele Menschen KI statt Google fragen und wie vollständig Tierarztpraxen eingetragen sind. Mit CSV.',
    definition:
      'In Deutschland wenden sich 61 Prozent der Hunde- und Katzenhalter bei Krankheitssymptomen zuerst an eine Tierarztpraxis, ' +
      '22 Prozent suchen zuerst im Internet und 6 Prozent fragen zuerst ein KI-Werkzeug (Uelzener, 2026).',
    lead:
      'Nach Betrieben in der Nähe suchen 77 Prozent über Suchmaschinen und 41 Prozent über KI-Werkzeuge. Zwei eigene Auszählungen zeigen, ' +
      'wie vollständig Tierarztpraxen in OpenStreetMap stehen und wie viele Praxis-Websites KI-Dienste aussperren.',
    statistiken: [
      'erste-anlaufstelle-tierhalter',
      'praxis-karteneintraege',
      'praxis-ki-crawler',
      'lokale-suche-wege',
      'ki-statt-suchmaschine',
      'ki-vertrauen-tierhalter',
      'gesundheitssuche-internet',
      'arztbewertungen-lesen',
    ],
    abschnitte: [
      {
        h2: 'Was in der Karte oft fehlt',
        absaetze: [
          'Telefonnummer, Website und Öffnungszeiten stehen zusammen nur bei 28,8 Prozent der Einträge in Deutschland. Bei 27,1 Prozent ' +
            'fehlen alle drei. In Österreich haben 42,7 Prozent von 782 Einträgen Öffnungszeiten, in der Schweiz 37,8 Prozent von 413.',
          'Eine Praxis kann ihren Eintrag bei OpenStreetMap mit einem kostenlosen Konto selbst ergänzen.',
        ],
      },
      {
        h2: 'Welcher Crawler wofür da ist',
        absaetze: [
          'OpenAI nutzt mehrere Crawler. OAI-SearchBot ist für die Suche in ChatGPT da, GPTBot sammelt Inhalte für das Training. ' +
            'Wer nur GPTBot sperrt, kann laut OpenAI weiter in den Suchantworten von ChatGPT stehen. Wer OAI-SearchBot sperrt, ' +
            'erscheint dort höchstens noch als Link.',
        ],
      },
      {
        h2: 'Was für Tierarztpraxen fehlt',
        absaetze: [
          'Wie viele Tierhalter in Deutschland ihre Praxis über eine Suchmaschine oder eine KI gefunden haben, haben wir bei der Suche am ' +
            '30.12.2026 nicht gefunden. Die Zahlen zu Suchwegen und Bewertungen stammen deshalb aus Umfragen zu Betrieben allgemein ' +
            'und zur Humanmedizin.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Muss eine Praxis etwas freischalten, damit ChatGPT ihre Website findet?',
        antwort:
          'Meist nicht. Von 2.046 geprüften Praxis-Websites in Deutschland sperren nur 2 den Crawler für die Suche in ChatGPT per ' +
          'robots.txt. Ob Firewall oder Hoster ihn blockieren, zeigt diese Prüfung nicht. Eine Garantie, genannt zu werden, gibt es nicht.',
      },
      {
        frage: 'Wie viele Menschen prüfen die Antworten einer KI?',
        antwort:
          'Von denen, die in Deutschland mit KI suchen, prüfen 57 Prozent die Antworten, bevor sie sie verwenden. 42 Prozent haben schon ' +
          'falsche oder erfundene Informationen bekommen (Bitkom, 2025).',
      },
    ],
    video: {
      datei: 'videos/tierarzt-online-suche.mp4',
      hochformat: 'videos/tierarzt-online-suche-4x5.mp4',
      poster: 'videos/tierarzt-online-suche.png',
      titel: 'Tierarzt-Suche im Internet in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: erste Anlaufstelle bei Krankheitssymptomen, Suche nach Betrieben in der Nähe, KI statt Suchmaschine und Angaben zu Tierarztpraxen in OpenStreetMap. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 27,
    },
  },
  {
    slug: KOMMUNIKATION,
    kategorie: 3,
    kurzTitel: 'Digitale Anmeldung und Kommunikation in Zahlen',
    h1: 'Wie digital kommunizieren Tierarztpraxen mit Tierhaltern?',
    titleTag: 'Digitale Kommunikation in Tierarztpraxen: Zahlen',
    description:
      'Digitale Anmeldung, Terminerinnerung, Textnachricht: was Tierarztpraxen anbieten und was Tierhalter wollen. Mit eigener Auszählung und CSV.',
    definition:
      'Mindestens 5,8 Prozent der Tierarztpraxen mit Website in Deutschland bieten dort eine digitale Anmeldung für neue Kunden oder ' +
      'Patienten an, 5,1 Prozent ein Formular als Datei (eigene Auszählung von 2.062 Websites, Dezember 2026).',
    lead:
      'In Nordamerika finden es 75 Prozent der befragten Tierhalter wichtig, Formulare vor dem Termin ausfüllen zu können. ' +
      'Dazu kommen Zahlen zu Terminerinnerungen und zur Technik in Praxen in den USA.',
    statistiken: [
      'praxis-anmeldeformulare',
      'digitaler-kontakt-tierhalter',
      'digitale-wuensche-tierhalter',
      'digitale-nutzung-tierhalter',
      'terminerinnerung-wunsch',
      'terminerinnerung-heute',
      'technik-praxen-usa',
      'erinnerung-wirkung-arzt',
    ],
    abschnitte: [
      {
        h2: 'Fast die Hälfte der Formulare ist eine Datei',
        absaetze: [
          'Von 225 Praxen mit eindeutigem Anmeldeformular auf der Website bieten 105 es nur als Datei an, meist als PDF. ' +
            'Die Angaben daraus muss jemand in die Praxissoftware übertragen.',
        ],
      },
      {
        h2: 'Was für Deutschland fehlt',
        absaetze: [
          'Wie viele Praxen in Deutschland Terminerinnerungen verschicken und wie viele Termine ohne Absage ausfallen, haben wir bei der ' +
            'Suche am 30.12.2026 nicht gefunden. Auch eine kontrollierte Studie zu Erinnerungen in Tierarztpraxen war nicht zu finden, ' +
            'deshalb steht hier eine Auswertung aus der Humanmedizin.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierarztpraxen sind per WhatsApp erreichbar?',
        antwort:
          '2,3 Prozent der Tierarztpraxen mit Website in Deutschland verlinken dort einen WhatsApp-Kontakt (eigene Auszählung von ' +
          '2.062 Websites, Dezember 2026). Praxen, die WhatsApp nutzen, ohne es zu verlinken, sind nicht mitgezählt.',
      },
      {
        frage: 'Wollen Tierhalter lieber eine Textnachricht oder einen Anruf?',
        antwort:
          'Bei Terminbestätigungen bevorzugten in den USA 51,5 Prozent eine Textnachricht und 29,4 Prozent eine Telefonnachricht ' +
          '(Colorado State University, 2018). Für Deutschland haben wir keine vergleichbare Umfrage gefunden.',
      },
    ],
    video: {
      datei: 'videos/tierarzt-kommunikation.mp4',
      hochformat: 'videos/tierarzt-kommunikation-4x5.mp4',
      poster: 'videos/tierarzt-kommunikation.png',
      titel: 'Digitale Kommunikation in Tierarztpraxen in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: digitale Anmeldung in Deutschland, Wünsche von Tierhaltern in Nordamerika, Terminerinnerungen und Software in Praxen in den USA. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 29,
    },
  },
  {
    slug: SMART,
    kategorie: 9,
    kurzTitel: 'Smarte Technik und Apps für Haustiere in Zahlen',
    h1: 'Wie viele Tierhalter nutzen smarte Technik und Apps?',
    titleTag: 'Smarte Haustiere: Zahlen zu GPS-Trackern und Apps',
    description:
      'GPS-Tracker, Gesundheits-Apps, Kameras: Wie viele Tierhalter in Deutschland und Großbritannien smarte Technik nutzen. Mit Diagrammen und CSV.',
    definition:
      '32 Prozent der Haustierhalter in Deutschland nutzen mindestens ein smartes Gerät für ihr Tier, 13 Prozent einen GPS-Tracker ' +
      '(Bitkom, Sommer 2026).',
    lead:
      '47 Prozent der Tierhalter in einer Umfrage von 2024 wünschen sich digitale Lösungen wie eine Gesundheits-App für ihr Tier. ' +
      'Dazu kommen Zahlen aus Großbritannien und die Downloads der Apps aus dieser Marktübersicht.',
    statistiken: [
      'smarte-geraete-nutzung',
      'smarte-geraete-interesse',
      'smarte-geraete-meinung',
      'gesundheits-app-wunsch',
      'informationsquellen-tierhalter',
      'downloads-tierhalter-apps',
      'gesundheit-ueberwachen-uk',
      'wuensche-tiertechnik-uk',
    ],
    abschnitte: [
      {
        h2: 'Beim Tierklo ist der Abstand am größten',
        absaetze: [
          '3 Prozent der Haustierhalter in Deutschland haben ein selbstreinigendes Tierklo, 28 Prozent können sich eines vorstellen. ' +
            'Bei Kameras liegen Nutzung und Interesse fast gleichauf, mit 5 und 6 Prozent.',
        ],
      },
      {
        h2: 'Was zu Praxis-Apps fehlt',
        absaetze: [
          'Die Umfragen fragen nach Geräten oder allgemein nach Gesundheits-Apps. Wie viele Tierhalter in Deutschland die App ihrer ' +
            'Tierarztpraxis nutzen, haben wir bei der Suche am 30.12.2026 nicht gefunden. Einen Anhaltspunkt geben die Downloads bei Google Play.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Haustiere in Deutschland tragen einen GPS-Tracker?',
        antwort:
          'Gezählt werden Halter, nicht Tiere: 13 Prozent der Haustierhalter in Deutschland nutzen einen GPS-Tracker, 26 Prozent ' +
          'können es sich vorstellen (Bitkom, Sommer 2026).',
      },
      {
        frage: 'Nutzen Tierhalter smarte Geräte, um die Gesundheit ihres Tieres zu überwachen?',
        antwort:
          '31 Prozent der Haustierhalter in Deutschland meinen, dass sie mit smarten Geräten Gesundheit und Wohlbefinden besser im Blick ' +
          'behalten können (Bitkom, Sommer 2026). In Großbritannien nutzen 10 Prozent der Halter, die auf das Wohlbefinden ihres Tieres ' +
          'achten, einen Aktivitätstracker (Purina, Herbst 2026).',
      },
    ],
    video: {
      datei: 'videos/smarte-haustiere.mp4',
      hochformat: 'videos/smarte-haustiere-4x5.mp4',
      poster: 'videos/smarte-haustiere.png',
      titel: 'Smarte Technik für Haustiere in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: smarte Geräte in Deutschland, Interesse daran, Meinungen dazu und Wünsche von Tierhaltern in Großbritannien. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 29,
    },
  },
  {
    slug: TELEMEDIZIN,
    kategorie: 7,
    kurzTitel: 'Telemedizin beim Tierarzt in Zahlen',
    h1: 'Wie viele Tierhalter und Tierärzte nutzen Telemedizin?',
    titleTag: 'Telemedizin beim Tierarzt: Zahlen zur Nutzung',
    description:
      'Online-Tierarzt und Videosprechstunde in Zahlen: Nutzung in Deutschland, Österreich, Ungarn, Großbritannien und den USA. Mit Diagramm und CSV.',
    definition:
      'In Deutschland hatten 2021 erst 11 Prozent der Befragten eine tierärztliche Online-Beratung genutzt. In Österreich hatten im März 2022 ' +
      '12,7 Prozent der Hundehalter und 7,2 Prozent der Katzenhalter Erfahrung mit Telemedizin.',
    lead:
      'Zum Vergleich: Beim Arzt gab es 2025 in Deutschland rund 3,24 Millionen Videosprechstunden. Für die Tiermedizin haben wir keine ' +
      'solche Zählung gefunden, deshalb stehen hier Umfragen aus sechs Ländern nebeneinander.',
    statistiken: [
      'telemedizin-oesterreich',
      'telemedizin-erfahrung-tierhalter',
      'telemedizin-bereitschaft-oesterreich',
      'telemedizin-meinung-oesterreich',
      'zahlungsbereitschaft-telemedizin',
      'vorteile-nachteile-telemedizin',
      'telemedizin-ungarn-angebot',
      'telemedizin-ungarn-huerden',
      'telemedizin-recht-tieraerzte',
      'telemedizin-usa-rueckgang',
      'videosprechstunden-arztpraxen',
    ],
    abschnitte: [
      {
        h2: 'Viele finden Telemedizin nützlich, wenige nutzen sie',
        absaetze: [
          'In der deutschen Umfrage von 2021 hielten 70,7 Prozent Telemedizin für nützlich, 11 Prozent hatten sie beim Tierarzt genutzt. ' +
            'In Österreich stimmen gut 60 Prozent mehreren Vorteilen zu. Einen Praxisbesuch durch eine Beratung aus der Ferne ersetzen würde ' +
            'nur gut jeder vierte Halter ohne Erfahrung damit.',
        ],
      },
      {
        h2: 'Was die Praxen bremst',
        absaetze: [
          'In Ungarn nennen Tierärzte ohne Online-Angebot vor allem fehlende Kapazität. In Deutschland hielten 93,5 Prozent der befragten ' +
            'Tierärzte die Regeln für unzureichend.',
          'Von den Praxen mit Website in Deutschland erwähnen dort 2,2 Prozent eine Videosprechstunde oder Telemedizin ' +
            '(eigene Auszählung, Dezember 2026).',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierhalter nutzen einen Online-Tierarzt?',
        antwort:
          'Eine aktuelle repräsentative Zahl für Deutschland haben wir nicht gefunden. 2021 hatten 11 Prozent der Befragten schon einmal ' +
          'eine tierärztliche Online-Beratung genutzt. In Österreich waren es im März 2022 bei Hundehaltern 12,7 Prozent, bei Katzenhaltern 7,2 Prozent.',
      },
      {
        frage: 'Würden Tierhalter für eine Videosprechstunde bezahlen?',
        antwort:
          '93,4 Prozent der befragten Tierhalter in Deutschland würden dafür bezahlen (TiHo Hannover, 2023/24). In Österreich finden ' +
          '65 Prozent, dass Telemedizin weniger kosten sollte als ein normaler Termin (2022).',
      },
    ],
    video: {
      datei: 'videos/telemedizin-tierarzt.mp4',
      hochformat: 'videos/telemedizin-tierarzt-4x5.mp4',
      poster: 'videos/telemedizin-tierarzt.png',
      titel: 'Telemedizin beim Tierarzt in Zahlen',
      beschreibung:
        'Animierte Balken in vier Szenen: Nutzung in drei Ländern, Meinungen in Österreich, Hürden für Tierärzte in Ungarn, Videosprechstunden beim Arzt in Deutschland. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 29,
    },
  },
  {
    slug: KI_EUROPA,
    kategorie: 4,
    kurzTitel: 'KI bei Tierärzten in Europa',
    h1: 'Wie viele Tierärzte in Deutschland und Europa nutzen KI?',
    titleTag: 'KI bei Tierärzten in Deutschland und Europa: Zahlen',
    description:
      'ChatGPT, Diagnostik, Diktat: Wie viele Tierärzte in Deutschland, Österreich, der Schweiz und 20 weiteren Ländern KI nutzen. Mit Diagramm und CSV.',
    definition:
      'In Deutschland nutzen 40 Prozent der Befragten aus der Tiermedizin im Beruf offene Sprachmodelle wie ChatGPT oder Gemini, ' +
      'in Österreich 38 Prozent und in der Schweiz 62 Prozent. In ganz Europa sind es 45 Prozent (FVE, Anfang 2026).',
    lead:
      'Die Zahlen stammen aus der Umfrage des europäischen Tierärzteverbands FVE. Sie lief von Dezember 2025 bis März 2026 und ' +
      'fragte zum ersten Mal nach KI. Repräsentativ ist sie laut FVE nicht.',
    statistiken: [
      'ki-sprachmodelle-dach',
      'ki-werkzeuge-dach',
      'ki-sprachmodelle-europa',
      'ki-werkzeuge-europa',
      'digitale-faehigkeiten-europa',
    ],
    abschnitte: [
      {
        h2: 'Offene Sprachmodelle liegen weit vor anderen KI-Werkzeugen',
        absaetze: [
          'In allen 23 Ländern nutzen mehr Befragte ein offenes Sprachmodell als jedes andere abgefragte KI-Werkzeug. ' +
            'Automatisches Diktat kommt in Deutschland auf 6 Prozent, am höchsten liegt es in den Niederlanden mit 10 Prozent.',
          'Bei KI in der Diagnostik führt Großbritannien mit 11 Prozent. In Deutschland sind es 8 Prozent, in Österreich 7 und in der Schweiz 5.',
        ],
      },
      {
        h2: 'Praxisketten und unabhängige Praxen',
        absaetze: [
          'Bei offenen Sprachmodellen unterscheiden sich beide kaum: 42 Prozent in Ketten, 41 Prozent in unabhängigen Praxen. ' +
            'Außerhalb der Praxis, etwa in Behörden und an Hochschulen, sind es 55 Prozent.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierärzte in Deutschland nutzen ChatGPT?',
        antwort:
          '40 Prozent der Befragten nutzen im Beruf offene Sprachmodelle wie ChatGPT oder Gemini (FVE, Anfang 2026). ' +
          'ChatGPT allein wurde nicht abgefragt.',
      },
      {
        frage: 'Wie viele Tierärzte in Europa nutzen gar keine KI?',
        antwort: '44 Prozent der Befragten in Europa nutzen keine KI-Werkzeuge (FVE, Anfang 2026).',
      },
    ],
    video: {
      datei: 'videos/ki-tieraerzte-europa.mp4',
      hochformat: 'videos/ki-tieraerzte-europa-4x5.mp4',
      poster: 'videos/ki-tieraerzte-europa.png',
      titel: 'KI bei Tierärzten in Deutschland und Europa',
      beschreibung:
        'Animierte Balken in drei Szenen: Sprachmodelle in Deutschland, Österreich und der Schweiz, KI-Werkzeuge in Deutschland, die zehn Länder mit den höchsten Werten. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 23,
    },
  },
  {
    slug: KI,
    kategorie: 4,
    kurzTitel: 'KI in Zahlen',
    h1: 'Wie viele Tierärzte nutzen KI?',
    titleTag: 'KI in der Tiermedizin: Zahlen im Ländervergleich',
    description:
      'Wie viele Tierärzte KI nutzen, wofür und mit welchen Bedenken: Umfragen aus Großbritannien, den USA, Kanada und China mit Quelle und Diagramm.',
    definition:
      'Je nach Land und Umfrage nutzen 21 bis 83,7 Prozent der Befragten KI im tiermedizinischen Beruf (2025 und 2026). ' +
      'In Deutschland nutzen 40 Prozent offene Sprachmodelle wie ChatGPT (FVE, Anfang 2026).',
    lead:
      'Die Spanne ist groß, weil die Umfragen verschiedene Gruppen befragen und über ein Jahr auseinanderliegen. ' +
      'Bei jeder Zahl stehen deshalb Land, Befragte und Auftraggeber.',
    statistiken: [
      'ki-laendervergleich',
      'ki-nutzung-nordamerika',
      'ki-anwendungen-usa',
      'ki-anwendungen-china',
      'ki-einsatz-grossbritannien',
      'ki-risiken-grossbritannien',
      'ki-sorgen-nordamerika',
    ],
    abschnitte: [
      {
        h2: 'Dokumentation in den USA, Diagnose in China',
        absaetze: [
          'In den USA schreibt KI vor allem Behandlungsberichte. In China nennen die Befragten zuerst Diagnose und Dosierung, ' +
            'in Großbritannien die Auswertung von Röntgenbildern.',
          'Von den Praxen in den USA, die KI nutzen, sagen knapp drei Viertel, dass sie damit effizienter arbeiten (Instinct). ' +
            'Bei Digitail und AAHA sieht etwa jeder fünfte Befragte bisher keine messbare Wirkung.',
        ],
      },
      {
        h2: 'Regeln fehlen oft',
        absaetze: [
          'Fast ein Drittel der Befragten in den USA und Kanada arbeitet ohne Vorgaben, Schulung oder Ansprechpartner für KI ' +
            '(Digitail und AAHA, 2026). In China wollen 93,8 Prozent, dass Behörden den Einsatz regeln.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierärzte in Deutschland nutzen KI?',
        antwort:
          '40 Prozent der Befragten aus der Tiermedizin in Deutschland nutzen im Beruf offene Sprachmodelle wie ChatGPT oder Gemini. ' +
          'In Österreich sind es 38 Prozent, in der Schweiz 62 Prozent (Umfrage des europäischen Tierärzteverbands FVE, Anfang 2026).',
      },
      {
        frage: 'Vertrauen Tierhalter der KI?',
        antwort:
          'Eher nicht: 66 Prozent der Hunde- und Katzenhalter in Deutschland vertrauen Auskünften von KI-Werkzeugen zur Gesundheit ' +
          'ihres Tieres eher wenig oder gar nicht (Uelzener Haustier-Studie 2026).',
      },
    ],
    video: {
      datei: 'videos/ki-tiermedizin-laendervergleich.mp4',
      hochformat: 'videos/ki-tiermedizin-laendervergleich-4x5.mp4',
      poster: 'videos/ki-tiermedizin-laendervergleich.png',
      titel: 'KI in der Tiermedizin: Ländervergleich, Einsatz und Risiken',
      beschreibung:
        'Animierte Balken in drei Szenen: Verbreitung nach Ländern, Einsatzzwecke in den USA, Risiken aus Sicht britischer Tierärzte. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 21,
    },
  },
  {
    slug: PRAXISWAHL,
    kategorie: 1,
    kurzTitel: 'Wahl der Tierarztpraxis in Zahlen',
    h1: 'Wie wählen Tierhalter ihre Tierarztpraxis aus?',
    titleTag: 'Wie Tierhalter ihre Tierarztpraxis auswählen: Zahlen',
    description:
      'Lage, Empfehlung, Online-Bewertungen, Website: Wonach Tierhalter ihre Tierarztpraxis auswählen. Umfragen aus Großbritannien und Australien mit CSV.',
    definition:
      'In Großbritannien achten 68 Prozent der Tierhalter bei der Wahl der Praxis auf die Lage und 44 Prozent auf Empfehlungen. ' +
      'Online-Bewertungen nennen 19 Prozent (Wettbewerbsbehörde CMA, 2024).',
    lead:
      'Die Zahlen stammen aus einer Befragung der britischen Wettbewerbsbehörde und einer Umfrage im Auftrag des Softwareanbieters ' +
      'Vetstoria. Für Deutschland, Österreich und die Schweiz haben wir bei einer Suche am 30.12.2026 keine Umfrage zu dieser Frage gefunden.',
    statistiken: [
      'praxiswahl-gruende',
      'praxiswahl-weg',
      'bewertungen-nach-alter',
      'website-verlassen',
      'wichtig-digitaler-service',
      'telemedizin-grossbritannien',
    ],
    abschnitte: [
      {
        h2: 'Wo sich die beiden Umfragen unterscheiden',
        absaetze: [
          'Online-Bewertungen kommen bei der Behörde auf 19 Prozent, bei Vetstoria auf 31 Prozent. Beide fragen verschieden: Die Behörde ' +
            'will wissen, was bei der Wahl eine Rolle spielte, Vetstoria, wie die Wahl zustande kam. Vetstoria verkauft außerdem Websites ' +
            'und Online-Buchung.',
          'Noch größer ist der Abstand beim Wechsel der Praxis. Laut Vetstoria halten es 35 Prozent für wahrscheinlich, dass sie im ' +
            'nächsten Jahr wechseln. Laut Behörde haben in den zwölf Monaten vor der Befragung 3 Prozent von sich aus gewechselt.',
        ],
      },
      {
        h2: 'Die Hälfte vergleicht nicht',
        absaetze: [
          '51 Prozent der Befragten in Großbritannien haben nur eine einzige Praxis in Betracht gezogen. 29 Prozent haben zwei verglichen, ' +
            '15 Prozent drei oder mehr (CMA). 35 Prozent haben ihre Praxis ausgesucht, bevor das Tier eine Behandlung brauchte. ' +
            'Gefragt wurden dazu nur Halter, die seit weniger als zehn Jahren bei ihrer Praxis sind.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie wichtig ist die Website bei der Wahl der Tierarztpraxis?',
        antwort:
          '29 Prozent der Tierhalter in Großbritannien und Australien haben sich schon einmal wegen der Website gegen eine Praxis ' +
          'entschieden. 60 Prozent haben das noch nie getan (Vetstoria, Oktober 2025).',
      },
      {
        frage: 'Suchen Tierhalter mit KI nach einer Tierarztpraxis?',
        antwort:
          'Bisher wenige: 6 Prozent der Tierhalter in Großbritannien und Australien nennen einen KI-Chatbot als Weg zu ihrer Praxis ' +
          '(Vetstoria, Oktober 2025). Für Deutschland haben wir keine belegte Zahl gefunden.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxis-auswahl.mp4',
      hochformat: 'videos/tierarztpraxis-auswahl-4x5.mp4',
      poster: 'videos/tierarztpraxis-auswahl.png',
      titel: 'Wie Tierhalter ihre Tierarztpraxis auswählen',
      beschreibung:
        'Animierte Balken in vier Szenen: Gründe für die Wahl der Praxis, Weg zur Praxis, Online-Bewertungen nach Alter, Schwächen von Websites. Ohne Ton.',
      veroeffentlicht: '2026-12-30',
      sekunden: 29,
    },
  },
  {
    slug: FORSCHUNG,
    kategorie: 4,
    kurzTitel: 'KI-Forschung in der Tiermedizin in Zahlen',
    h1: 'Wie viel wird zu KI in der Tiermedizin geforscht?',
    titleTag: 'KI-Forschung in der Tiermedizin: Zahlen seit 2017',
    description:
      'Fachartikel zu KI und Telemedizin in der Tiermedizin pro Jahr, ausgezählt in PubMed: von 25 KI-Artikeln 2020 auf 323 im Jahr 2026. Mit CSV.',
    definition:
      'In der Datenbank PubMed kamen 2026 bis zum 29. Dezember 323 Fachartikel zu künstlicher Intelligenz mit Bezug zur Tiermedizin ' +
      'hinzu. 2020 waren es 25.',
    lead:
      'Damit ist 2026 rund jeder neunzehnte neue Fachartikel mit Bezug zur Tiermedizin auch ein Artikel zu KI: 323 von 6.209. ' +
      'Im Jahr 2020 waren es 25 von 3.831.',
    statistiken: ['ki-fachartikel', 'ki-fachartikel-themen', 'telemedizin-fachartikel'],
    abschnitte: [
      {
        h2: 'Was die Zahlen über die Praxis sagen',
        absaetze: [
          'Mehr Fachartikel bedeuten nicht, dass ein Werkzeug in der Praxis geprüft ist. Wer ein KI-Produkt kaufen will, kann den ' +
            'Hersteller nach einer Studie zu genau diesem Produkt fragen und sie in PubMed nachlesen.',
          'Bei der Telemedizin ist kein vergleichbarer Anstieg zu sehen. Seit 2022 kommen jedes Jahr zwischen 13 und 18 Artikel hinzu.',
        ],
      },
      {
        h2: 'So haben wir gezählt',
        absaetze: [
          'Gesucht haben wir am 29.12.2026 nach „veterinar*“ zusammen mit „artificial intelligence“, „machine learning“, „deep ' +
            'learning“, „large language model“ oder „ChatGPT“ in Titel und Zusammenfassung. Die Quelle unter jedem Diagramm ' +
            'öffnet die Suche direkt in PubMed.',
          'PubMed nimmt vor allem englische Zusammenfassungen auf. Deutschsprachige Fachzeitschriften sind nur zum Teil enthalten.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Studien gibt es zu ChatGPT in der Tiermedizin?',
        antwort:
          '51 der 323 Fachartikel zu KI mit Bezug zur Tiermedizin, die 2026 in PubMed aufgenommen wurden, erwähnen Sprachmodelle ' +
          'wie ChatGPT (Stand 29.12.2026).',
      },
      {
        frage: 'Wie viele Tierärzte nutzen KI?',
        antwort:
          'Je nach Land und Umfrage 21 bis 83,7 Prozent der Befragten (2025 und 2026). In Deutschland nutzen 40 Prozent ' +
          'offene Sprachmodelle wie ChatGPT (FVE, Anfang 2026).',
      },
    ],
    video: {
      datei: 'videos/ki-forschung-tiermedizin.mp4',
      hochformat: 'videos/ki-forschung-tiermedizin-4x5.mp4',
      poster: 'videos/ki-forschung-tiermedizin.png',
      titel: 'KI-Forschung in der Tiermedizin seit 2017',
      beschreibung:
        'Animierte Balken: Fachartikel zu KI in der Tiermedizin je Jahr, ihre Themen und Fachartikel zu Telemedizin. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 22,
    },
  },
  {
    slug: TECHNIK,
    kategorie: 13,
    kurzTitel: 'Technik von Praxis-Websites in Zahlen',
    h1: 'Womit sind die Websites von Tierarztpraxen gebaut?',
    titleTag: 'Praxis-Websites beim Tierarzt: Technik in Zahlen 2026',
    description:
      'WordPress, Baukasten, Handy-Ansicht, strukturierte Daten: Technik von 2.062 Websites deutscher Tierarztpraxen, selbst ausgezählt. Mit CSV.',
    definition:
      '40,7 Prozent der Tierarztpraxen mit Website in Deutschland nutzen WordPress und 21,2 Prozent einen Homepage-Baukasten. Bei ' +
      '9,6 Prozent fehlt auf der Startseite die Einstellung für Handys (Dezember 2026).',
    lead:
      'Grundlage ist unsere Auszählung von 2.062 Praxis-Websites vom 29.12.2026. Sie zeigt auch, wie selten Praxen eine ' +
      'Videosprechstunde oder einen digitalen Telefonassistenten auf der Website nennen.',
    statistiken: ['website-systeme', 'website-technik', 'website-video-ki'],
    abschnitte: [
      {
        h2: 'Was die Technik für Praxen bedeutet',
        absaetze: [
          'Fehlt die Einstellung für Handys, zeigt der Browser die Seite verkleinert wie am Computer. Tierhalter müssen dann ' +
            'hineinzoomen, um Telefonnummer oder Öffnungszeiten zu lesen.',
          'Strukturierte Daten geben Name, Adresse und Öffnungszeiten in einer Form an, die Suchmaschinen direkt auslesen können. Mit ' +
            'den Typen „VeterinaryCare“ oder „LocalBusiness“ erkennen sie die Seite als Praxis vor Ort. Ob eine Praxis dadurch ' +
            'weiter oben erscheint, haben wir nicht untersucht.',
        ],
      },
      {
        h2: 'So haben wir gezählt',
        absaetze: [
          'Das System erkennen wir an Dateipfaden und Angaben im Quelltext, zum Beispiel „wp-content“ bei WordPress. Nennungen im ' +
            'sichtbaren Text zählen nicht. Die Praxisliste stammt aus OpenStreetMap, Praxen ohne Eintrag oder ohne Website fehlen.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierarztpraxen bieten eine Videosprechstunde an?',
        antwort:
          '46 von 2.062 ausgewerteten Praxen in Deutschland nennen auf der Startseite oder einer Terminseite eine Videosprechstunde ' +
          'oder Telemedizin, das sind 2,2 Prozent (Dezember 2026). Wer das Angebot nur auf einer anderen Unterseite nennt, ist nicht erfasst.',
      },
      {
        frage: 'Wie viele Tierarztpraxen nutzen eine KI am Telefon?',
        antwort:
          'Auf der Website nennen das bisher 9 von 2.062 ausgewerteten Praxen (Dezember 2026). Praxen, die einen Telefonassistenten ' +
          'nutzen und das nicht auf der Website schreiben, sind nicht erfasst.',
      },
    ],
    video: {
      datei: 'videos/praxis-website-technik.mp4',
      hochformat: 'videos/praxis-website-technik-4x5.mp4',
      poster: 'videos/praxis-website-technik.png',
      titel: 'Womit sind die Websites von Tierarztpraxen gebaut?',
      beschreibung:
        'Animierte Balken: Website-Systeme, Handy-Ansicht und strukturierte Daten sowie Videosprechstunde und KI-Telefonassistenz. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 22,
    },
  },
  {
    slug: DACH,
    kategorie: 2,
    kurzTitel: 'Online-Termine beim Tierarzt im DACH-Vergleich',
    h1: 'Online-Termine beim Tierarzt: Deutschland, Österreich und Schweiz',
    titleTag: 'Online-Termine beim Tierarzt: DACH-Vergleich 2026',
    description:
      'Wie viele Tierarztpraxen in Deutschland, Österreich und der Schweiz Online-Termine anbieten. Eigene Auszählung von 2.488 Praxis-Websites, mit CSV.',
    definition:
      'Rund jede vierte Tierarztpraxis mit Website bietet Online-Termine an: mindestens 26,9 Prozent in Deutschland, 26,6 Prozent in ' +
      'der Schweiz und 26,1 Prozent in Österreich (Dezember 2026).',
    lead:
      'Wir haben dafür am 29.12.2026 die Websites von 2.488 Tierarztpraxen automatisch ausgewertet: 2.062 in Deutschland, 272 in ' +
      'Österreich und 154 in der Schweiz. Bei Facebook und Instagram unterscheiden sich die Länder deutlich.',
    statistiken: ['online-termine-dach', 'soziale-netzwerke-dach'],
    abschnitte: [
      {
        h2: 'So haben wir gezählt',
        absaetze: [
          'Die Praxislisten stammen aus OpenStreetMap. Dort hatten 351 von 784 Einträgen in Österreich und 188 von 415 in der Schweiz ' +
            'eine Website. Nach Abzug von Dubletten, nicht erreichbaren Seiten und fremden Inhalten blieben 272 und 154 Praxen.',
          'Als Online-Buchung zählt ein Link oder ein eingebautes Fenster eines bekannten Buchungssystems auf der Startseite oder auf ' +
            'bis zu zwei Unterseiten zu Terminen. Kontaktformulare zählen nicht. Für die Schweiz haben wir auch nach französischen und ' +
            'italienischen Bezeichnungen gesucht.',
          'Praxen ohne Website oder ohne Eintrag bei OpenStreetMap fehlen. Der Anteil unter allen Praxen eines Landes kann deshalb ' +
            'niedriger liegen.',
        ],
      },
      {
        h2: 'Andere Länder, andere Buchungssysteme',
        absaetze: [
          'In Österreich und der Schweiz sind Buchungssysteme verbreitet, die in Deutschland kaum vorkommen. Mit der Liste der in ' +
            'Deutschland üblichen Systeme hätten wir in Österreich nur 11 Prozent gefunden. Wir haben die Liste deshalb für alle drei ' +
            'Länder erweitert und Deutschland neu gezählt. Der deutsche Wert stieg dadurch von 26,8 auf 26,9 Prozent.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierarztpraxen in Österreich bieten Online-Termine an?',
        antwort:
          'Mindestens 26,1 Prozent der Praxen mit Website: 71 von 272 ausgewerteten Praxen (Dezember 2026).',
      },
      {
        frage: 'Wie viele Tierarztpraxen in der Schweiz bieten Online-Termine an?',
        antwort:
          'Mindestens 26,6 Prozent der Praxen mit Website: 41 von 154 ausgewerteten Praxen (Dezember 2026).',
      },
      {
        frage: 'Wie oft verlinken Praxen WhatsApp?',
        antwort:
          'Selten: 3,2 Prozent in der Schweiz, 2,3 Prozent in Deutschland und 2,2 Prozent in Österreich verlinken einen WhatsApp-Kontakt ' +
          '(Dezember 2026).',
      },
    ],
    video: {
      datei: 'videos/online-termine-dach.mp4',
      hochformat: 'videos/online-termine-dach-4x5.mp4',
      poster: 'videos/online-termine-dach.png',
      titel: 'Online-Termine beim Tierarzt im DACH-Vergleich',
      beschreibung:
        'Animierte Balken: Online-Terminbuchung sowie Facebook und Instagram auf Praxis-Websites in Deutschland, Österreich und der Schweiz. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 15,
    },
  },
  {
    slug: WEBSITES,
    kategorie: 1,
    kurzTitel: 'Websites von Tierarztpraxen in Zahlen',
    h1: 'Was bieten Tierarztpraxen auf ihrer Website an?',
    titleTag: '2.062 Websites von Tierarztpraxen ausgewertet (2026)',
    description:
      'Eigene Auszählung: Wie viele Tierarztpraxen in Deutschland Online-Termine, WhatsApp, Facebook oder Instagram anbieten. Mit Ländervergleich und CSV.',
    definition:
      'Mindestens 26,9 Prozent der Tierarztpraxen mit Website in Deutschland bieten dort eine Online-Terminbuchung an. ' +
      'Facebook verlinken 26,5 Prozent, Instagram 21,7 Prozent und WhatsApp 2,3 Prozent (Dezember 2026).',
    lead:
      'Wir haben dafür am 29.12.2026 die Websites von 2.062 Tierarztpraxen automatisch ausgewertet. Eine andere Erhebung zu ' +
      'Online-Terminen in deutschen Tierarztpraxen haben wir nicht gefunden.',
    statistiken: ['praxis-websites-online-termine', 'praxis-websites-bundeslaender', 'praxis-websites-kanaele'],
    abschnitte: [
      {
        h2: 'So haben wir gezählt',
        absaetze: [
          'Die Praxisliste stammt aus OpenStreetMap. Von 5.438 Einträgen hatten 2.677 eine Website. Ohne Dubletten, ' +
            'Tierheilpraktiker, Physiotherapie und Tierheime blieben 2.570 Adressen. Davon waren 2.062 lesbar und gehörten noch zu ' +
            'einer Praxis.',
          'Je Praxis haben wir die Startseite und bis zu zwei eigene Unterseiten zu Terminen gelesen. Als Online-Buchung zählt ein ' +
            'Link oder ein eingebautes Fenster eines bekannten Buchungssystems. Kontaktformulare und reine Check-in-Links zählen nicht. ' +
            'Von 25 zufällig gezogenen Treffern führten alle zu einem Buchungssystem.',
          'Praxen ohne Website oder ohne Eintrag bei OpenStreetMap fehlen. Der Anteil unter allen Tierarztpraxen in Deutschland kann ' +
            'deshalb niedriger liegen.',
        ],
      },
      {
        h2: 'Vergleich mit Arztpraxen',
        absaetze: [
          'In der Humanmedizin gaben 40 Prozent der befragten Arztpraxen an, Online-Termine anzubieten (2025). Dort wurden Praxen ' +
            'befragt, hier haben wir Websites gelesen. Die beiden Werte sind deshalb nur grob vergleichbar.',
          'Mindestens drei Tierarztpraxen schreiben auf ihrer Website, dass sie die Online-Terminvergabe beendet oder ausgesetzt haben.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tierarztpraxen haben WhatsApp auf der Website?',
        antwort:
          '48 von 2.062 ausgewerteten Praxen in Deutschland verlinken einen WhatsApp-Kontakt, das sind 2,3 Prozent (Dezember 2026). ' +
          'Reine Teilen-Knöpfe sind nicht mitgezählt.',
      },
      {
        frage: 'Darf ich die Zahlen verwenden?',
        antwort:
          'Ja, mit Link auf diese Seite als Quelle. Die Werte stehen auch in der CSV-Datei. Welche Praxis was anbietet, ' +
          'veröffentlichen wir nicht.',
      },
    ],
    video: {
      datei: 'videos/tierarztpraxen-websites.mp4',
      hochformat: 'videos/tierarztpraxen-websites-4x5.mp4',
      poster: 'videos/tierarztpraxen-websites.png',
      titel: '2.062 Websites von Tierarztpraxen ausgewertet',
      beschreibung:
        'Animierte Balken: Online-Terminbuchung auf Websites deutscher Tierarztpraxen, Vergleich der Bundesländer und verlinkte Kanäle. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 22,
    },
  },
  {
    slug: TERMINE,
    kategorie: 2,
    kurzTitel: 'Tierarzttermine in Zahlen',
    h1: 'Wie kommen Tierhalter an einen Tierarzttermin?',
    titleTag: 'Tierarzttermine in Zahlen: Telefon und Online-Buchung',
    description:
      'Wie oft ein Anruf zum Termin führt, welche Termine Tierhalter online buchen wollen und woran die Buchung hakt. Mit Diagrammen, Video und CSV.',
    definition:
      '67 Prozent von 5.053 Testanrufen bei Tierarztpraxen in den USA führten zu einem Terminangebot (2025). In Deutschland ' +
      'würden 75,4 Prozent der Befragten Impftermine gern online buchen (2021).',
    lead:
      'Die Zahlen zeigen, wie gut Praxen am Telefon erreichbar sind und welche Termine Tierhalter selbst buchen würden. ' +
      'Eine repräsentative Umfrage zur Online-Buchung beim Tierarzt haben wir für Deutschland, Österreich und die Schweiz nicht gefunden.',
    statistiken: [
      'testanrufe-tierarztpraxen',
      'online-buchbar-tierhalter',
      'buchungsweg-tierhalter',
      'probleme-terminbuchung',
      'stoert-beim-tierarztbesuch',
      'tierarzttermin-und-beruf',
      'arzttermine-online',
      'online-termine-arztpraxen',
    ],
    abschnitte: [
      {
        h2: 'Wie lange Neukunden in den USA warten',
        absaetze: [
          'Wer bei den Testanrufen einen Termin bekam, wartete im Schnitt 6,4 Tage. Die Hälfte der Termine lag innerhalb von ' +
            '3 Tagen, 90 Prozent innerhalb von 16 Tagen. Auf dem Land waren es im Schnitt 8,6 Tage, sonst 5,8.',
          'Auch die Bundesstaaten unterscheiden sich: In Texas dauerte es im Schnitt 2,7 Tage, in Pennsylvania 8,5.',
        ],
      },
      {
        h2: 'Was das für die Online-Buchung heißt',
        absaetze: [
          'In den Testanrufen scheiterten 23,3 Prozent daran, dass niemand ans Telefon ging oder die Warteschleife zu lang war. ' +
            'Nur 3,9 Prozent scheiterten an fehlenden Plätzen. Ob eine Online-Buchung diese Anrufer aufgefangen hätte, hat die ' +
            'Studie nicht untersucht.',
          'In der deutschen Umfrage liegen Impfungen und Nachkontrollen vorn, Notfälle weit hinten. Praxen, die Online-Buchung ' +
            'einführen, können deshalb mit diesen beiden Terminarten anfangen.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Buchen Tierhalter lieber online oder am Telefon?',
        antwort:
          'In Großbritannien und Australien liegt das Telefon mit 43 Prozent vor der Online-Buchung mit 27 Prozent. Gefragt ' +
          'wurde nach Terminen ohne Eile, Auftraggeber war ein Anbieter von Online-Buchung.',
      },
    ],
    verwandt: [
      { slug: WEBSITES, satz: 'Wie viele Praxen in Deutschland Online-Termine anbieten, zeigt unsere eigene Auszählung:' },
    ],
    video: {
      datei: 'videos/tierarzttermine-telefon-online.mp4',
      hochformat: 'videos/tierarzttermine-telefon-online-4x5.mp4',
      poster: 'videos/tierarzttermine-telefon-online.png',
      titel: 'Tierarzttermine: Telefon und Online-Buchung in Zahlen',
      beschreibung:
        'Animierte Balken: Ergebnis von 5.053 Testanrufen in den USA, online buchbare Terminarten in Deutschland und bevorzugte Buchungswege. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 21,
    },
  },
  {
    slug: SOFTWARE,
    kategorie: 6,
    kurzTitel: 'Praxissoftware in Zahlen',
    h1: 'Welche Praxissoftware nutzen Tierarztpraxen?',
    titleTag: 'Marktanteile: Praxissoftware für Tierärzte in Zahlen',
    description:
      'Marktanteile von Avimark, Cornerstone, ezyVet und anderen in Nordamerika, Cloud gegen Server und was für Deutschland, Österreich und die Schweiz fehlt.',
    definition:
      'In Nordamerika nutzen 25,4 Prozent der Tierarztpraxen Avimark, 19,5 Prozent Cornerstone und 16,5 Prozent ezyVet (2026). ' +
      'Für Deutschland, Österreich und die Schweiz haben wir keine vergleichbare Umfrage gefunden.',
    lead:
      'Die Zahlen stammen aus einer Befragung von 1.273 Praxen in den USA und Kanada. Auf den deutschsprachigen Markt ' +
      'lassen sie sich nicht übertragen: Die meisten dieser Programme kommen in unserer Marktübersicht nicht vor.',
    statistiken: ['marktanteile-praxissoftware', 'cloud-oder-server', 'praxissoftware-nutzung-usa'],
    abschnitte: [
      {
        h2: 'Zwei Konzerne, sechs Programme',
        absaetze: [
          'Avimark, Pulse und Impromed gehören zu Covetrus, Cornerstone, ezyVet und Neo zu IDEXX. Zusammengezählt kommt IDEXX auf ' +
            '40,0 Prozent der Praxen und Covetrus auf 38,6 Prozent.',
          'ezyVet steht häufiger in großen Praxen: Dort arbeiten im Schnitt 6,0 Tierärzte in Vollzeit, bei Avimark 3,9. ' +
            'Nach Tierärzten gerechnet liegt ezyVet deshalb bei 21,8 Prozent und Avimark bei 23,0 Prozent.',
        ],
      },
      {
        h2: 'Was davon im deutschsprachigen Raum vorkommt',
        absaetze: [
          'Von den Programmen im Diagramm stehen Digitail und Provet Cloud auch in unserer Marktübersicht. Beide sind in Nordamerika ' +
            'mit weniger als 1 Prozent vertreten. IDEXX ist in der Übersicht mit einem anderen Produkt dabei, mit Animana.',
          'Einzelne Hersteller nennen eigene Nutzerzahlen, zählen aber mal Personen und mal Praxen. Marktanteile ergeben sich daraus nicht.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Welche Praxissoftware ist in Deutschland am weitesten verbreitet?',
        antwort:
          'Das ist öffentlich nicht belegt. Wir haben bei einer Suche am 29.12.2026 keine Umfrage gefunden, die Marktanteile für ' +
          'Deutschland, Österreich oder die Schweiz ausweist.',
      },
      {
        frage: 'Läuft neue Praxissoftware nur noch in der Cloud?',
        antwort:
          'Für Nordamerika sagt der Bericht: Jedes Programm, das dort in den vergangenen fünf Jahren auf den Markt kam, läuft in der Cloud.',
      },
    ],
    video: {
      datei: 'videos/praxissoftware-marktanteile.mp4',
      hochformat: 'videos/praxissoftware-marktanteile-4x5.mp4',
      poster: 'videos/praxissoftware-marktanteile.png',
      titel: 'Praxissoftware in Nordamerika: Marktanteile 2026',
      beschreibung:
        'Animierte Balken: Anteile der zehn meistgenutzten Programme, danach Server und Cloud im Vergleich. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 15,
    },
  },
  {
    slug: REGISTER,
    kategorie: 12,
    kurzTitel: 'Haustierregister in Zahlen',
    h1: 'Wie viele Haustiere sind registriert?',
    titleTag: 'Wie viele Haustiere sind registriert? Zahlen für DACH',
    description:
      'Registrierte Hunde und Katzen in der Schweiz seit 2016, Hunde in Österreich seit 2020 und die Zahlen von TASSO, mit Diagramm, Video und CSV.',
    definition:
      'In der Schweiz waren Ende September 2026 817.712 Katzen und 548.304 Hunde registriert, in Österreich 2024 ' +
      '730.861 Hunde. TASSO nennt nach eigenen Angaben rund 11,5 Millionen Tiere.',
    lead:
      'Ein Register verbindet die Chipnummer eines Tieres mit seinem Halter. Die Zahlen zeigen, wie viele Tiere ' +
      'eingetragen sind. Wie viele Tiere in einem Land leben, lässt sich daraus nicht ablesen.',
    statistiken: ['register-schweiz', 'register-oesterreich', 'register-tasso'],
    abschnitte: [
      {
        h2: 'Was die Schweizer Kurve zeigt',
        absaetze: [
          'Im November 2020 waren in der Schweiz erstmals mehr Katzen als Hunde registriert. Seit Januar 2016 hat sich ' +
            'die Zahl der registrierten Katzen fast verdreifacht, bei den Hunden kamen 13 Prozent dazu.',
          'Bei den Hunden war der Höchststand im Mai 2024 mit 557.162 Tieren erreicht. Im September 2026 waren es ' +
            '8.858 weniger.',
        ],
      },
      {
        h2: 'Warum sich die Länder schlecht vergleichen lassen',
        absaetze: [
          'In der Schweiz ist der Eintrag für Hunde Pflicht und für Katzen freiwillig. In Österreich müssen Hunde und ' +
            'Zuchtkatzen eingetragen werden: Im August 2025 standen dort 753.194 Hunde und 15.538 Katzen in der Datenbank. ' +
            'In Deutschland fehlt eine bundesweite Pflicht, und die Register gehören Vereinen und Verbänden.',
          'Auch das Löschen läuft verschieden. Die Schweizer Zahlen zählen lebende Tiere. In Österreich verschwindet ein ' +
            'nicht abgemeldeter Hund erst 20 beziehungsweise 25 Jahre nach seinem Geburtsjahr automatisch aus der Datenbank.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tiere vermittelt TASSO im Jahr zurück?',
        antwort: 'TASSO nennt auf seiner Website mehr als 96.500 Tiere pro Jahr (gelesen am 29.12.2026).',
      },
      {
        frage: 'Wie viele Hunde sind in Deutschland registriert?',
        antwort:
          'Eine Gesamtzahl gibt es nicht. Es fehlt eine bundesweite Pflicht, mehrere Register arbeiten nebeneinander, und ' +
          'ein Tier kann in mehreren stehen.',
      },
    ],
    video: {
      datei: 'videos/registrierte-katzen-hunde-schweiz.mp4',
      hochformat: 'videos/registrierte-katzen-hunde-schweiz-4x5.mp4',
      poster: 'videos/registrierte-katzen-hunde-schweiz.png',
      titel: 'Registrierte Katzen und Hunde in der Schweiz, 2016 bis 2026',
      beschreibung:
        'Animiertes Liniendiagramm: Die registrierten Katzen in der Schweiz überholen im November 2020 die registrierten Hunde. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 16,
    },
  },
];

/** Video zur Seite, erzeugt mit scripts/gen-video.mjs aus denselben Daten. */
export const VIDEO: Video = {
  datei: 'videos/digitale-tierarztpraxis-in-zahlen.mp4',
  poster: 'videos/digitale-tierarztpraxis-in-zahlen.png',
  titel: 'Die digitale Tierarztpraxis in Zahlen',
  beschreibung:
    'Vier Statistiken zu KI und Telemedizin in Tierarztpraxen als animierte Diagramme, mit Quelle im Bild. Ohne Ton.',
  veroeffentlicht: '2026-12-29',
  sekunden: 26,
};
