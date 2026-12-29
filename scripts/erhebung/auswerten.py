"""Zählt Online-Buchung und Kontaktwege. Aufruf: auswerten.py k.json"""
import collections
import json
import re
import sys

# Adressen, an denen die Buchung eines Anbieters erkennbar ist. Reine Check-in- und Anmeldelinks zählen nicht.
BUCHUNG = {
    'petsXL':'appointment-registration-start',
    'Petleo':['petleo.app','link.petleo.de'],
    'termin.vet':'www.termin.vet/',
    'termine.vet':'app.termine.vet',
    'Vetstoria':'booking.vetstoria.com',
    'inBehandlung':'ib-appt/widget',
    'debevet':'app.debevet.de',
    'Terminland':['terminland.de/','terminland.eu/'],
    'Timify':'book.timify.com',
    'Heiland':'termine.heiland.com',
    'terminonline':'terminonlinewebapp',
    'apovetfiles':'cal.apovetfiles.de',
    'Calendly':'//calendly.com/',
    'around.pet':'termine.around.pet',
    'Doctolib':'doctolib.de/',
    'samedi':'samedi.de',
    'eTermin':'www.etermin.net/',
    'cituro':'app.cituro.com/',
    'Rex':'my.rex.app',
    'filu':'my.filu.vet/book',
    'Vetera':'my.vetera.com/',
    'Lupa':'store.lupapets.com/booking',
    'vet-booking.net':'.vet-booking.net',
    'VetNative':'bookings.vetnative.com/book',
    'Diana':'dianaonlineappointments',
    'localsearch':['booking.localsearch.ch/','booking-widget.services.local.ch/'],
    'Doctena':'doctena.at/',
    'oneclic.vet':'oneclic.vet/fr/widget',
    'monrendezvousveto':'monrendezvousveto.fr/clinique',
    'sowasol':'terminsuche.sowasol.de/',
    'andere':['youcanbook.me','simplybook','shore.com/','appointmind','setmore.com','acuityscheduling','//cal.com/','tucalendi','calenso','dr-flex','calendar.app.google','calendar.google.com/calendar/appointments','calendar.google.com/calendar/u/0/appointments','/bookwithme','outlook.office365.com/owa/calendar'],
}
KANAL = {
    'Facebook': r'facebook\.com/(?!tr\b|sharer|share|policy|policies|privacy|about|legal|help|plugins|dialog|wix\b)[\w.%-]{3,}',
    'Instagram': r'instagram\.com/(?!explore|about|legal|wix\b|p/)[\w.]{3,}',
    # Ohne Nummer ist es ein Teilen-Knopf und kein Kontaktweg.
    'WhatsApp': r'//wa\.me/(?!\?text)|(?:api|web)\.whatsapp\.com/send\?.*phone=|whatsapp://send\?.*phone=|whatsapp\.com/channel',
    'YouTube': r'youtube\.com/(?:@|channel/|user/|c/)',
    'TikTok': r'tiktok\.com/@',
}
KEINE_PRAXIS = r'tierarztindeutschland|notdienst|tiernotruf|bookyourvet|tierarztsuche|heilprax'


def buchung(o):
    t = '\n'.join(o['adr'] + [l[0] for l in o['links']]).lower()
    if 'petleo.app' in t and 'check-in/?register' in t and 'book-appointment' not in t:
        t = t.replace('petleo.app', '')
    return [n for n, p in BUCHUNG.items() if any(q in t for q in ([p] if isinstance(p, str) else p))]


def wirbt(o):
    """Text wirbt mit Online-Terminen, ein bekanntes System ist nicht verlinkt."""
    return re.search(r'(?<!t-)online[ -](?:termin|buch)|termin\w*.{0,20}(?<!t-)online|(?<!t-)online.{0,25}termin|(?:rendez-?vous|rdv) en ligne|réserver en ligne|appuntament\w* online|prenota\w* online', o['text'], re.I)


def praxen(datei):
    gesehen, aus = set(), []
    for o in json.load(open(datei)):
        if 'links' not in o or re.search(KEINE_PRAXIS, o['url'], re.I):
            continue
        ziel = re.sub(r'^https?://(www\.)?', '', o['ziel']).split('?')[0].rstrip('/').lower()
        # Fast leere Seiten sind geparkt oder nur mit JavaScript lesbar.
        if ziel in gesehen or (len(o['text']) < 400 and not buchung(o)):
            continue
        # Abgelaufene Domains, auf denen heute etwas anderes steht.
        if re.search(r'casino|domain (?:is )?(?:registered|for sale)|domain steht zum verkauf', o['text'][:3000], re.I) or not re.search(
            r'tierarzt|tierärzt|tieraerzt|tiermedizin|tierklinik|kleintier|pferde|veterin|\bvet|vétérin', o['text'] + o['ziel'], re.I
        ):
            continue
        gesehen.add(ziel)
        aus.append(o)
    return aus


if __name__ == '__main__':
    P = praxen(sys.argv[1])
    n = len(P)
    print('lesbare Praxis-Websites', n)

    def zeile(name, k):
        print(f'{name}: {k} = {100 * k / n:.1f} %')

    zeile('Online-Buchung erkannt', sum(bool(buchung(o)) for o in P))
    zeile('nur im Text beworben, ungeprüft', sum(not buchung(o) and bool(wirbt(o)) for o in P))
    for name, p in KANAL.items():
        zeile(name, sum(any(re.search(p, l[0], re.I) for l in o['links']) for o in P))
    zeile('ohne https', sum(not o['ziel'].startswith('https') for o in P))
    print(collections.Counter(x for o in P for x in buchung(o)).most_common())
