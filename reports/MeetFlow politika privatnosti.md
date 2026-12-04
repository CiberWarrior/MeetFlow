# Politika privatnosti platforme MeetFlow

Javna stranica je [/privacy](/privacy), od 4. prosinca 2026. Ovo nije pravni savjet. Podaci o obrtu preuzeti su s [politike na renatahorvat.com](https://renatahorvat.com/hr/privacy-policy).

Ova politika vrijedi za platformu MeetFlow: naslovnicu, upit za ponudu, račune organizatora i pretplatu. Ne vrijedi za prijave sudionika pojedine konferencije. Tu obavijest daje agencija ili organizator tog događaja, jer ovisi o vrsti konferencije i o tome koje podatke oni traže.

## Tko je odgovoran

Za upite, račune i pretplatu MeetFlowa voditelj obrade je:

**CreativeStar, obrt za računalne usluge, vl. Renata Horvat**  
Josipa Pupačića 4, 10090 Zagreb, Hrvatska  
OIB: 04904111520  
Matični broj obrta: 99173433  
E-pošta: screatives.info@gmail.com

Službenik za zaštitu podataka nije imenovan.

## Dvije odvojene obavijesti

| Tko | Za što | Čija je obavijest |
| --- | --- | --- |
| MeetFlow | upit za ponudu, administratorski račun, pretplata, sigurnost platforme | ova politika |
| Agencija ili organizator | prijava sudionika, sažetak, smještaj, uplata kotizacije, recenzija | njihova politika, zasebno za svaku konferenciju |

MeetFlow za konferencijske podatke radi po uputama te agencije: čuva ih, prikazuje ovlaštenim administratorima i šalje potvrde. Ne odlučuje koja će se polja tražiti ni koliko će agencija te podatke čuvati. Zahtjev sudionika o podacima s prijave ide agenciji navedenoj na obrascu. Ako stigne MeetFlowu, prosljeđuje se toj agenciji.

## Što MeetFlow obrađuje sam

**Upit za ponudu.** Ime, e-pošta, organizacija, telefon ako ga osoba upiše, opis događaja i poruka. Uz to se spremaju IP adresa i vrsta preglednika, radi zaštite obrasca od zlouporabe. Služe da se odgovori na upit i pripremi ponuda. Bez imena, e-pošte, organizacije i poruke upit se ne može obraditi. Telefon nije obavezan.

**Račun organizatora.** Ime, e-pošta, organizacija, telefon ako je upisan, lozinka u sustavu prijave i ovlasti za konferencije. Služe da se otvori račun i da osoba uđe samo u svoje konferencije.

**Pretplata.** Ime, e-pošta, organizacija, odabrani plan i status plaćanja. Broj kartice obrađuje Stripe. MeetFlow ga ne sprema.

**Sigurnost.** IP adresa, vrijeme zahtjeva i zapis prijave. Služe da se zaustavi zlouporaba i da račun ostane zaštićen. Ne koriste se za oglašavanje.

Pravna osnova za upit, račun i pretplatu je ugovor ili priprema ugovora. Za zaštitu obrasca i računa osnova je legitimni interes: sigurna platforma i odgovor na poslovni upit. Računi i porezna dokumentacija čuvaju se koliko traži zakon.

## Kome se podaci daju

- Supabase čuva bazu, prijave i datoteke.
- Vercel pokreće aplikaciju.
- Resend šalje e-poštu, na primjer potvrdu upita ili aktivaciju računa.
- Stripe naplaćuje pretplatu karticom.
- Upstash, kad je uključen, broji zahtjeve po IP adresi da se obrazac ne zatrpa.

Pristup imaju osobe koje vode MeetFlow. Agencija vidi samo konferencije koje su joj dodijeljene.

Prema javnim dokumentima pružatelja, provjerenima 4. prosinca 2026.:

- **Resend** čuva sadržaj poruka, zapise dostave i podatke o računu u Sjedinjenim Američkim Državama. Odabir regije slanja, na primjer Irske, mijenja samo odakle poruka kreće, ne gdje se podaci čuvaju. Prijenos iz EU pokrivaju standardne ugovorne klauzule i EU–SAD okvir za zaštitu podataka. ([Resend, GDPR](https://resend.com/security/gdpr/))
- **Stripe** za korisnike izvan Amerika ugovara irsko društvo, a radi pružanja usluge podaci se prenose društvu Stripe, LLC u Sjedinjenim Američkim Državama. Prvo se koristi EU–SAD okvir za zaštitu podataka, a ako on ne pokriva prijenos, standardne ugovorne klauzule. ([Stripe DPA](https://stripe.com/legal/dpa), [dodatak o prijenosima](https://stripe.com/legal/dta))
- **Vercel** kao glavno mjesto obrade navodi Sjedinjene Američke Države i može obrađivati podatke i drugdje gdje rade njegovi podizvršitelji. Za prijenos iz EU koristi standardne ugovorne klauzule. Zadana regija funkcija je SAD, osim ako je u projektu odabrana druga. ([Vercel DPA](https://vercel.com/legal/dpa))
- **Supabase** drži bazu, prijave, datoteke i sigurnosne kopije u regiji koju odabere vlasnik projekta. Zapisi, telemetrija, podrška i predmemorija datoteka mogu se obrađivati izvan te regije. Za prijenos iz EU koristi standardne ugovorne klauzule. Regija projekta MeetFlow nije vidljiva iz javnih stranica i mora se provjeriti u postavkama projekta prije tvrdnje da je baza u EU. ([Supabase, GDPR](https://supabase.com/docs/guides/security/gdpr-compliance), [FAQ o lokaciji](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq))
- **Upstash** je američko društvo s aktivnim EU–SAD okvirom za zaštitu podataka. Regija baze bira se po projektu. MeetFlow ga koristi samo ako je uključen, i tada za IP adrese radi ograničenja broja zahtjeva. Nije javno vidljivo je li uključen ni koja mu je regija. ([Upstash, privatnost](https://upstash.com/trust/privacy))

Kopiju primijenjenih klauzula može se zatražiti na screatives.info@gmail.com.

## Koliko se čuva

Računi koji su knjigovodstvene isprave čuvaju se najmanje 11 godina od zadnjeg dana poslovne godine na koju se odnose, prema članku 10. Zakona o računovodstvu (Narodne novine 85/2024). Fiskalizirani eRačun čuva se u izvornom obliku šest godina od isteka godine izdavanja, prema članku 35. Zakona o fiskalizaciji (Narodne novine 89/2025), ako je fiskalizacija provedena.

Upit za ponudu čuva se dok traje dopisivanje i dok je potreban za pripremu ili izvršenje ponude. Račun organizatora čuva se dok je otvoren, a nakon zatvaranja dok je potreban za ugovor, račun ili sigurnost računa. Sigurnosni zapisi čuvaju se dok su potrebni za zaštitu obrasca i računa. Za ta tri zapisa aplikacija nema kraći automatski rok brisanja.

Konferencijske podatke MeetFlow briše prema uputi agencije ili kad se konferencija ukloni. Izvoz koji je agencija već preuzela MeetFlow ne može obrisati.

## Prava

Možete tražiti pristup, ispravak, brisanje, ograničenje obrade i kopiju podataka. Na obradu radi sigurnosti i odgovora na upit možete uložiti prigovor. Odgovor stiže u roku od mjeseca.

Za podatke s prijave na konferenciju obratite se agenciji tog događaja. Za upit, račun ili pretplatu pišite na screatives.info@gmail.com, CreativeStar, obrt za računalne usluge, vl. Renata Horvat, Josipa Pupačića 4, 10090 Zagreb.

Pritužbu možete podnijeti Agenciji za zaštitu osobnih podataka, Ulica Metela Ožegovića 16, 10 000 Zagreb, azop@azop.hr, ili putem [zahtjeva na azop.hr](https://azop.hr/zahtjev-za-utvrdivanje-povrede-prava/).

## Kolačići

Koriste se samo kolačići potrebni za prijavu i za pamćenje odabranog jezika. Nema kolačića za oglašavanje ni za praćenje posjeta. Za te nužne kolačiće privola nije potrebna.

## Automatizirane odluke

MeetFlow ne donosi odluke o ljudima isključivo automatski.

## Zemlja

Trenutačno se politika i uvjeti temelje samo na Hrvatskoj. Voditelj obrade, AZOP, rokovi za račune i primjeri pružatelja u ovom tekstu vrijede za taj slučaj. Nadopuna za drugu zemlju još nije napisana. Kad zatreba, navest će samo ono što tamo traži zakon: nadzorno tijelo, rok čuvanja računa i posebna prava.

Agencija na obrascu svoje konferencije stavlja svoju politiku i svoje uvjete. Za događaj izvan Hrvatske ona dodaje nadopunu za tu zemlju.

Uvjeti korištenja MeetFlowa su zaseban dokument. I oni dobivaju nadopunu po zemlji. Ova politika nije uvjet korištenja i ne traži se da je netko prihvati.

## Objava

Poveznica je u podnožju platforme MeetFlow i vodi na `/privacy`. Na testnom obrascu IST 2027 ista poveznica stoji ispod kućice, odvojeno od uvjeta e-Toursa. Ostale konferencije i dalje vode samo na politiku i uvjete agencije. Na obrascu za ponudu poveznica još nije dodana.

Datum primjene: **4. prosinca 2026.**
