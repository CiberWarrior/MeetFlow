import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getLocale } from 'next-intl/server'
import Footer from '@/components/Footer'
import '../home-typography.css'
import '../home-hero.css'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  if (locale === 'hr') {
    return {
      title: 'Politika privatnosti | MeetFlow',
      description:
        'Obavijest o obradi podataka na platformi MeetFlow: upiti, računi organizatora, pretplata i sigurnost.',
    }
  }
  return {
    title: 'Privacy policy | MeetFlow',
    description:
      'How the MeetFlow platform handles quote inquiries, organizer accounts, subscriptions, and security data.',
  }
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900"
    >
      {children}
    </a>
  )
}

function PolicyShell({
  title,
  intro,
  children,
}: {
  title: string
  intro: string
  children: ReactNode
}) {
  return (
    <main>
      <section className="relative overflow-hidden bg-[#080d1c] text-white" aria-labelledby="privacy-heading">
        <div
          aria-hidden="true"
          className="home-hero-glow absolute inset-0"
          style={{ background: 'radial-gradient(60% 90% at 78% 40%, rgba(99, 102, 241, 0.22), transparent 70%)' }}
        />
        <div className="relative mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20">
          <h1
            id="privacy-heading"
            className="text-balance text-4xl leading-tight tracking-[-0.03em] sm:text-5xl"
          >
            {title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">{intro}</p>
        </div>
      </section>
      <article className="bg-white">
        <div className="mx-auto max-w-3xl space-y-10 px-4 py-14 text-base leading-relaxed text-slate-700 sm:px-6 md:py-16 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </article>
      <Footer />
    </main>
  )
}

function PrivacyHr() {
  return (
    <PolicyShell
      title="Politika privatnosti"
      intro="Ova obavijest vrijedi za platformu MeetFlow. Datum primjene: 4. prosinca 2026."
    >
      <p>
        Vrijedi za naslovnicu, upit za ponudu, račune organizatora i pretplatu. Ne vrijedi za prijave
        sudionika pojedine konferencije. Tu obavijest daje agencija ili organizator tog događaja, jer
        ovisi o vrsti konferencije i o tome koje podatke oni traže.
      </p>

      <section className="space-y-3">
        <h2>Tko je odgovoran</h2>
        <p>Za upite, račune i pretplatu MeetFlowa voditelj obrade je:</p>
        <p>
          <strong className="text-slate-900">CreativeStar, obrt za računalne usluge, vl. Renata Horvat</strong>
          <br />
          Josipa Pupačića 4, 10090 Zagreb, Hrvatska
          <br />
          OIB: 04904111520
          <br />
          Matični broj obrta: 99173433
          <br />
          E-pošta:{' '}
          <a className="text-indigo-700 underline underline-offset-2" href="mailto:screatives.info@gmail.com">
            screatives.info@gmail.com
          </a>
        </p>
        <p>Službenik za zaštitu podataka nije imenovan.</p>
      </section>

      <section className="space-y-3">
        <h2>Dvije odvojene obavijesti</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-900">
                <th className="py-2 pr-4 font-semibold">Tko</th>
                <th className="py-2 pr-4 font-semibold">Za što</th>
                <th className="py-2 font-semibold">Čija je obavijest</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100 align-top">
                <td className="py-3 pr-4">MeetFlow</td>
                <td className="py-3 pr-4">upit za ponudu, administratorski račun, pretplata, sigurnost platforme</td>
                <td className="py-3">ova politika</td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4">Agencija ili organizator</td>
                <td className="py-3 pr-4">prijava sudionika, sažetak, smještaj, uplata kotizacije, recenzija</td>
                <td className="py-3">njihova politika, zasebno za svaku konferenciju</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          MeetFlow za konferencijske podatke radi po uputama te agencije: čuva ih, prikazuje ovlaštenim
          administratorima i šalje potvrde. Ne odlučuje koja će se polja tražiti ni koliko će agencija te
          podatke čuvati. Zahtjev sudionika o podacima s prijave ide agenciji navedenoj na obrascu. Ako
          stigne MeetFlowu, prosljeđuje se toj agenciji.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Što MeetFlow obrađuje sam</h2>
        <p>
          <strong className="text-slate-900">Upit za ponudu.</strong> Ime, e-pošta, organizacija, telefon
          ako ga osoba upiše, opis događaja i poruka. Uz to se spremaju IP adresa i vrsta preglednika,
          radi zaštite obrasca od zlouporabe. Služe da se odgovori na upit i pripremi ponuda. Bez imena,
          e-pošte, organizacije i poruke upit se ne može obraditi. Telefon nije obavezan.
        </p>
        <p>
          <strong className="text-slate-900">Račun organizatora.</strong> Ime, e-pošta, organizacija,
          telefon ako je upisan, lozinka u sustavu prijave i ovlasti za konferencije. Služe da se otvori
          račun i da osoba uđe samo u svoje konferencije.
        </p>
        <p>
          <strong className="text-slate-900">Pretplata.</strong> Ime, e-pošta, organizacija, odabrani plan
          i status plaćanja. Broj kartice obrađuje Stripe. MeetFlow ga ne sprema.
        </p>
        <p>
          <strong className="text-slate-900">Sigurnost.</strong> IP adresa, vrijeme zahtjeva i zapis
          prijave. Služe da se zaustavi zlouporaba i da račun ostane zaštićen. Ne koriste se za
          oglašavanje.
        </p>
        <p>
          Pravna osnova za upit, račun i pretplatu je ugovor ili priprema ugovora. Za zaštitu obrasca i
          računa osnova je legitimni interes: sigurna platforma i odgovor na poslovni upit. Računi i
          porezna dokumentacija čuvaju se koliko traži zakon.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Kome se podaci daju</h2>
        <ul>
          <li>Supabase čuva bazu, prijave i datoteke.</li>
          <li>Vercel pokreće aplikaciju.</li>
          <li>Resend šalje e-poštu, na primjer potvrdu upita ili aktivaciju računa.</li>
          <li>Stripe naplaćuje pretplatu karticom.</li>
          <li>Upstash, kad je uključen, broji zahtjeve po IP adresi da se obrazac ne zatrpa.</li>
        </ul>
        <p>Pristup imaju osobe koje vode MeetFlow. Agencija vidi samo konferencije koje su joj dodijeljene.</p>
        <p>Prema javnim dokumentima pružatelja, provjerenima 4. prosinca 2026.:</p>
        <ul>
          <li>
            <strong className="text-slate-900">Resend</strong> čuva sadržaj poruka, zapise dostave i
            podatke o računu u Sjedinjenim Američkim Državama. Odabir regije slanja, na primjer Irske,
            mijenja samo odakle poruka kreće, ne gdje se podaci čuvaju. Prijenos iz EU pokrivaju
            standardne ugovorne klauzule i EU–SAD okvir za zaštitu podataka.{' '}
            <ExternalLink href="https://resend.com/security/gdpr/">Resend, GDPR</ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Stripe</strong> za korisnike izvan Amerika ugovara irsko
            društvo, a radi pružanja usluge podaci se prenose društvu Stripe, LLC u Sjedinjenim
            Američkim Državama. Prvo se koristi EU–SAD okvir za zaštitu podataka, a ako on ne pokriva
            prijenos, standardne ugovorne klauzule.{' '}
            <ExternalLink href="https://stripe.com/legal/dpa">Stripe DPA</ExternalLink>,{' '}
            <ExternalLink href="https://stripe.com/legal/dta">dodatak o prijenosima</ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Vercel</strong> kao glavno mjesto obrade navodi Sjedinjene
            Američke Države i može obrađivati podatke i drugdje gdje rade njegovi podizvršitelji. Za
            prijenos iz EU koristi standardne ugovorne klauzule. Zadana regija funkcija je SAD, osim ako
            je u projektu odabrana druga.{' '}
            <ExternalLink href="https://vercel.com/legal/dpa">Vercel DPA</ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Supabase</strong> drži bazu, prijave, datoteke i sigurnosne
            kopije u regiji koju odabere vlasnik projekta. Zapisi, telemetrija, podrška i predmemorija
            datoteka mogu se obrađivati izvan te regije. Za prijenos iz EU koristi standardne ugovorne
            klauzule. Regija projekta MeetFlow nije navedena u ovoj obavijesti jer nije vidljiva iz
            javnih stranica pružatelja.{' '}
            <ExternalLink href="https://supabase.com/docs/guides/security/gdpr-compliance">
              Supabase, GDPR
            </ExternalLink>
            ,{' '}
            <ExternalLink href="https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq">
              FAQ o lokaciji
            </ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Upstash</strong> je američko društvo s aktivnim EU–SAD
            okvirom za zaštitu podataka. Regija baze bira se po projektu. MeetFlow ga koristi samo ako je
            uključen, i tada za IP adrese radi ograničenja broja zahtjeva. Nije javno vidljivo je li
            uključen ni koja mu je regija.{' '}
            <ExternalLink href="https://upstash.com/trust/privacy">Upstash, privatnost</ExternalLink>
          </li>
        </ul>
        <p>
          Kopiju primijenjenih klauzula može se zatražiti na{' '}
          <a className="text-indigo-700 underline underline-offset-2" href="mailto:screatives.info@gmail.com">
            screatives.info@gmail.com
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2>Koliko se čuva</h2>
        <p>
          Računi koji su knjigovodstvene isprave čuvaju se najmanje 11 godina od zadnjeg dana poslovne
          godine na koju se odnose, prema članku 10. Zakona o računovodstvu (Narodne novine 85/2024).
          Fiskalizirani eRačun čuva se u izvornom obliku šest godina od isteka godine izdavanja, prema
          članku 35. Zakona o fiskalizaciji (Narodne novine 89/2025), ako je fiskalizacija provedena.
        </p>
        <p>
          Upit za ponudu čuva se dok traje dopisivanje i dok je potreban za pripremu ili izvršenje
          ponude. Račun organizatora čuva se dok je otvoren, a nakon zatvaranja dok je potreban za
          ugovor, račun ili sigurnost računa. Sigurnosni zapisi čuvaju se dok su potrebni za zaštitu
          obrasca i računa. Za ta tri zapisa aplikacija nema kraći automatski rok brisanja.
        </p>
        <p>
          Konferencijske podatke MeetFlow briše prema uputi agencije ili kad se konferencija ukloni.
          Izvoz koji je agencija već preuzela MeetFlow ne može obrisati.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Prava</h2>
        <p>
          Možete tražiti pristup, ispravak, brisanje, ograničenje obrade i kopiju podataka. Na obradu
          radi sigurnosti i odgovora na upit možete uložiti prigovor. Odgovor stiže u roku od mjeseca.
        </p>
        <p>
          Za podatke s prijave na konferenciju obratite se agenciji tog događaja. Za upit, račun ili
          pretplatu pišite na screatives.info@gmail.com, CreativeStar, obrt za računalne usluge, vl.
          Renata Horvat, Josipa Pupačića 4, 10090 Zagreb.
        </p>
        <p>
          Pritužbu možete podnijeti Agenciji za zaštitu osobnih podataka, Ulica Metela Ožegovića 16,
          10 000 Zagreb, azop@azop.hr, ili putem{' '}
          <ExternalLink href="https://azop.hr/zahtjev-za-utvrdivanje-povrede-prava/">
            zahtjeva na azop.hr
          </ExternalLink>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2>Kolačići</h2>
        <p>
          Koriste se samo kolačići potrebni za prijavu i za pamćenje odabranog jezika. Nema kolačića za
          oglašavanje ni za praćenje posjeta. Za te nužne kolačiće privola nije potrebna.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Automatizirane odluke</h2>
        <p>MeetFlow ne donosi odluke o ljudima isključivo automatski.</p>
      </section>

      <section className="space-y-3">
        <h2>Zemlja</h2>
        <p>
          Trenutačno se politika temelji samo na Hrvatskoj. Voditelj obrade, AZOP, rokovi za račune i
          primjeri pružatelja u ovom tekstu vrijede za taj slučaj. Nadopuna za drugu zemlju još nije
          napisana. Kad zatreba, navest će samo ono što tamo traži zakon: nadzorno tijelo, rok čuvanja
          računa i posebna prava.
        </p>
        <p>
          Agencija na obrascu svoje konferencije stavlja svoju politiku i svoje uvjete. Za događaj izvan
          Hrvatske ona dodaje nadopunu za tu zemlju.
        </p>
        <p>
          Uvjeti korištenja MeetFlowa su zaseban dokument. I oni dobivaju nadopunu po zemlji. Ova
          politika nije uvjet korištenja i ne traži se da je netko prihvati.
        </p>
      </section>
    </PolicyShell>
  )
}

function PrivacyEn() {
  return (
    <PolicyShell
      title="Privacy policy"
      intro="This notice covers the MeetFlow platform. It applies from 4 December 2026."
    >
      <p>
        It covers the homepage, quote inquiries, organizer accounts, and subscriptions. It does not
        cover participant registrations for a particular conference. That notice comes from the agency
        or organizer of the event, because it depends on the type of conference and the data they ask
        for.
      </p>

      <section className="space-y-3">
        <h2>Who is responsible</h2>
        <p>For MeetFlow inquiries, accounts, and subscriptions, the controller is:</p>
        <p>
          <strong className="text-slate-900">CreativeStar, obrt za računalne usluge, vl. Renata Horvat</strong>
          <br />
          Josipa Pupačića 4, 10090 Zagreb, Croatia
          <br />
          OIB: 04904111520
          <br />
          Craft register number: 99173433
          <br />
          Email:{' '}
          <a className="text-indigo-700 underline underline-offset-2" href="mailto:screatives.info@gmail.com">
            screatives.info@gmail.com
          </a>
        </p>
        <p>No data protection officer has been appointed.</p>
      </section>

      <section className="space-y-3">
        <h2>Two separate notices</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-900">
                <th className="py-2 pr-4 font-semibold">Who</th>
                <th className="py-2 pr-4 font-semibold">For what</th>
                <th className="py-2 font-semibold">Whose notice</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100 align-top">
                <td className="py-3 pr-4">MeetFlow</td>
                <td className="py-3 pr-4">quote inquiry, administrator account, subscription, platform security</td>
                <td className="py-3">this policy</td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4">Agency or organizer</td>
                <td className="py-3 pr-4">participant registration, abstract, accommodation, fee payment, review</td>
                <td className="py-3">their own policy, separate for each conference</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          For conference data, MeetFlow acts on that agency’s instructions: it stores the data, shows
          it to authorized administrators, and sends confirmations. It does not decide which fields are
          required or how long the agency keeps the data. A participant’s request about registration
          data goes to the agency named on the form. If it reaches MeetFlow, it is passed on to that
          agency.
        </p>
      </section>

      <section className="space-y-3">
        <h2>What MeetFlow processes itself</h2>
        <p>
          <strong className="text-slate-900">Quote inquiry.</strong> Name, email, organization, phone if
          the person enters it, a description of the event, and the message. The IP address and browser
          type are also stored, to protect the form from abuse. They are used to reply and prepare a
          quote. An inquiry cannot be handled without a name, email, organization, and message. Phone
          is optional.
        </p>
        <p>
          <strong className="text-slate-900">Organizer account.</strong> Name, email, organization, phone
          if entered, the password held by the sign-in system, and conference permissions. They are used
          to open the account and to let the person into only their conferences.
        </p>
        <p>
          <strong className="text-slate-900">Subscription.</strong> Name, email, organization, the chosen
          plan, and payment status. Stripe processes the card number. MeetFlow does not store it.
        </p>
        <p>
          <strong className="text-slate-900">Security.</strong> IP address, request time, and the sign-in
          record. They are used to stop abuse and keep the account protected. They are not used for
          advertising.
        </p>
        <p>
          The legal basis for an inquiry, an account, and a subscription is a contract or steps before a
          contract. The basis for protecting the form and the account is legitimate interest: a secure
          platform and a reply to a business inquiry. Invoices and tax records are kept for as long as
          the law requires.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Who receives the data</h2>
        <ul>
          <li>Supabase stores the database, sign-in records, and files.</li>
          <li>Vercel runs the application.</li>
          <li>Resend sends email, for example an inquiry confirmation or an account activation.</li>
          <li>Stripe charges the subscription by card.</li>
          <li>Upstash, when enabled, counts requests by IP address so the form is not flooded.</li>
        </ul>
        <p>People who run MeetFlow have access. An agency sees only the conferences assigned to it.</p>
        <p>According to the providers’ public documents, checked on 4 December 2026:</p>
        <ul>
          <li>
            <strong className="text-slate-900">Resend</strong> stores message content, delivery logs, and
            account data in the United States. Choosing a sending region, such as Ireland, changes only
            where the message is dispatched, not where the data is stored. Transfers from the EU are
            covered by standard contractual clauses and the EU–US Data Privacy Framework.{' '}
            <ExternalLink href="https://resend.com/security/gdpr/">Resend, GDPR</ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Stripe</strong> contracts through its Irish company for
            customers outside the Americas, and transfers data to Stripe, LLC in the United States to
            provide the service. It uses the EU–US Data Privacy Framework first, and standard
            contractual clauses where that framework does not cover the transfer.{' '}
            <ExternalLink href="https://stripe.com/legal/dpa">Stripe DPA</ExternalLink>,{' '}
            <ExternalLink href="https://stripe.com/legal/dta">data transfers addendum</ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Vercel</strong> names the United States as its primary
            place of processing and may also process data where its subprocessors operate. It uses
            standard contractual clauses for transfers from the EU. The default function region is the
            United States unless the project selects another.{' '}
            <ExternalLink href="https://vercel.com/legal/dpa">Vercel DPA</ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Supabase</strong> keeps the database, authentication,
            files, and backups in the region chosen by the project owner. Logs, telemetry, support, and
            file cache may be processed outside that region. It uses standard contractual clauses for
            transfers from the EU. The MeetFlow project region is not stated in this notice, because it
            is not visible from the provider’s public pages.{' '}
            <ExternalLink href="https://supabase.com/docs/guides/security/gdpr-compliance">
              Supabase, GDPR
            </ExternalLink>
            ,{' '}
            <ExternalLink href="https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq">
              residency FAQ
            </ExternalLink>
          </li>
          <li>
            <strong className="text-slate-900">Upstash</strong> is a US company with an active EU–US
            Data Privacy Framework listing. The database region is chosen per project. MeetFlow uses it
            only when it is enabled, and then for IP addresses to limit the number of requests. It is
            not publicly visible whether it is enabled or which region it uses.{' '}
            <ExternalLink href="https://upstash.com/trust/privacy">Upstash privacy</ExternalLink>
          </li>
        </ul>
        <p>
          A copy of the clauses used can be requested at{' '}
          <a className="text-indigo-700 underline underline-offset-2" href="mailto:screatives.info@gmail.com">
            screatives.info@gmail.com
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2>How long data is kept</h2>
        <p>
          Accounting records are kept for at least 11 years from the last day of the business year they
          relate to, under Article 10 of the Croatian Accounting Act (Official Gazette 85/2024). A
          fiscalized e-invoice is kept in its original form for six years from the end of the year of
          issue, under Article 35 of the Fiscalization Act (Official Gazette 89/2025), where
          fiscalization was carried out.
        </p>
        <p>
          A quote inquiry is kept while the correspondence continues and while it is needed to prepare
          or carry out the quote. An organizer account is kept while it is open, and after closure
          while it is needed for the contract, an invoice, or account security. Security logs are kept
          while they are needed to protect the form and the account. The application has no shorter
          automatic deletion period for those three records.
        </p>
        <p>
          MeetFlow deletes conference data on the agency’s instruction or when the conference is
          removed. It cannot delete an export the agency has already downloaded.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Your rights</h2>
        <p>
          You can ask for access, correction, deletion, restriction, and a copy of the data. You can
          object to processing carried out for security or to reply to an inquiry. A reply is sent
          within one month.
        </p>
        <p>
          For data from a conference registration, contact the agency of that event. For an inquiry, an
          account, or a subscription, write to screatives.info@gmail.com, CreativeStar, obrt za
          računalne usluge, vl. Renata Horvat, Josipa Pupačića 4, 10090 Zagreb.
        </p>
        <p>
          You can complain to the Croatian Personal Data Protection Agency, Ulica Metela Ožegovića 16,
          10000 Zagreb, azop@azop.hr, or through the{' '}
          <ExternalLink href="https://azop.hr/zahtjev-za-utvrdivanje-povrede-prava/">
            form on azop.hr
          </ExternalLink>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2>Cookies</h2>
        <p>
          Only cookies needed for sign-in and for remembering the selected language are used. There are
          no advertising or visit-tracking cookies. Consent is not required for these necessary cookies.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Automated decisions</h2>
        <p>MeetFlow does not make decisions about people by automated means alone.</p>
      </section>

      <section className="space-y-3">
        <h2>Country</h2>
        <p>
          The policy is currently based only on Croatia. The controller, AZOP, the invoice periods, and
          the provider examples in this text apply to that case. A supplement for another country has
          not been written. When one is needed, it will state only what that country’s law requires: the
          supervisory authority, the invoice retention period, and any special rights.
        </p>
        <p>
          On its conference form, the agency places its own policy and its own terms. For an event
          outside Croatia, the agency adds the supplement for that country.
        </p>
        <p>
          MeetFlow’s terms of use are a separate document. They also receive a country supplement. This
          policy is not the terms of use, and no one is asked to accept it.
        </p>
      </section>
    </PolicyShell>
  )
}

export default async function PrivacyPage() {
  const locale = await getLocale()
  return locale === 'hr' ? <PrivacyHr /> : <PrivacyEn />
}
