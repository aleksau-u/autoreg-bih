export const VRSTE_VOZILA = [
  { id: 'putnicko', label: 'Putničko vozilo' },
  { id: 'teretno', label: 'Teretno / Kombi' },
  { id: 'motocikl', label: 'Motocikl' },
];

export const BONUS_OPCIJE = [
  { label: '50% popusta (Premijski razred 1 - Max bonus)', faktor: 0.50 },
  { label: '40% popusta (Premijski razred 2)', faktor: 0.60 },
  { label: '30% popusta (Premijski razred 3)', faktor: 0.70 },
  { label: '20% popusta (Premijski razred 4)', faktor: 0.80 },
  { label: '10% popusta (Premijski razred 5)', faktor: 0.90 },
  { label: '0% – Bez bonusa / Novi vozač (100%)', faktor: 1.00 },
  { label: '+15% malus (1 šteta)', faktor: 1.15 },
  { label: '+30% malus (2 štete)', faktor: 1.30 },
];

export const KANTONI_FBIH = [
  { id: 'KS', naziv: 'Kanton Sarajevo (KS)', koefPoreza: 1.0 },
  { id: 'HNK', naziv: 'Hercegovačko-neretvanski kanton (HNK)', koefPoreza: 1.0 },
  { id: 'TK', naziv: 'Tuzlanski kanton (TK)', koefPoreza: 1.0 },
  { id: 'ZDK', naziv: 'Zeničko-dobojski kanton (ZDK)', koefPoreza: 1.0 },
  { id: 'SBK', naziv: 'Srednjobosanski kanton (SBK)', koefPoreza: 0.9 },
  { id: 'USK', naziv: 'Unsko-sanski kanton (USK)', koefPoreza: 1.0 },
  { id: 'ZHK', naziv: 'Zapadnohercegovački kanton (ZHK)', koefPoreza: 0.85 },
  { id: 'K10', naziv: 'Kanton 10 (Livno)', koefPoreza: 0.85 },
  { id: 'PK', naziv: 'Posavski kanton (PK)', koefPoreza: 0.9 },
  { id: 'BPK', naziv: 'Bosansko-podrinjski kanton (BPK)', koefPoreza: 0.9 },
];

export const FAQ_LISTA = [
  {
    pitanje: 'Šta je potrebno za produženje registracije vozila u BiH?',
    odgovor:
      'Potrebna je važeća saobraćajna dozvola (potvrda o registraciji), vlasnička dozvola (potvrda o vlasništvu), lična karta vlasnika, stara polisa osiguranja (ako mijenjate osiguravajuću kuću) i zapisnik sa tehničkog pregleda.'
  },
  {
    pitanje: 'Kako ostvariti 50% bonusa na polisu osiguranja?',
    odgovor:
      'Bonus od 50% stiče se nakon 5 godina uzastopne registracije bez prijavljene štete po osnovu autoodgovornosti. Bonus je vezan za vlasnika vozila (JMBG) i prenosi se prilikom kupovine drugog vozila uz prilaganje stare polise i kupoprodajnog ugovora.'
  },
  {
    pitanje: 'Koliko ranije se može uraditi tehnički pregled i registracija?',
    odgovor:
      'Tehnički pregled i produženje registracije mogu se obaviti do 30 dana prije isteka važeće registracije, pri čemu novi datum važenja počinje teći od dana isteka prethodne registracije (ne gubite dane).'
  },
  {
    pitanje: 'Da li je Zeleni karton obavezan za putovanje van BiH?',
    odgovor:
      'Za zemlje EU, Srbiju, Crnu Goru i Hrvatsku dovoljne su BiH registarske tablice (sistem registarske oznake), ali je Zeleni karton i dalje obavezan za Sjevernu Makedoniju, Albaniju i Tursku. Preporučuje se vađenje jer košta svega 4–5 KM uz polisu.'
  }
];

// Ažurirana osnovna premija AO osiguranja (2026 tarifa BiH / RS)
function getOsnovnaPremijaAO(vrstaVozila, kw, ccm, nosivostTona) {
  if (vrstaVozila === 'motocikl') {
    if (ccm <= 50) return 85;
    if (ccm <= 125) return 155;
    if (ccm <= 250) return 230;
    if (ccm <= 500) return 330;
    if (ccm <= 750) return 450;
    return 540;
  }

  if (vrstaVozila === 'teretno') {
    if (nosivostTona <= 1.0) return 610;
    if (nosivostTona <= 2.0) return 735;
    if (nosivostTona <= 3.5) return 885;
    if (nosivostTona <= 7.0) return 1240;
    return 1750;
  }

  // Putničko vozilo (po kW - tačna tarifa 2026)
  if (kw <= 22) return 246;
  if (kw <= 33) return 306;
  if (kw <= 44) return 380;
  if (kw <= 55) return 454;
  if (kw <= 66) return 530;
  if (kw <= 84) return 627;
  if (kw <= 110) return 750;
  return 895;
}

// Porez na upotrebu motornih vozila
function getPorezNaVozilo(entitet, vrstaVozila, kw, ccm, godiste, nosivostTona, koefKantona = 1.0) {
  const trenutnaGodina = new Date().getFullYear();
  const starost = Math.max(0, trenutnaGodina - godiste);

  if (vrstaVozila === 'motocikl') {
    if (starost > 10) return 0;
    const baza = ccm <= 125 ? 15 : ccm <= 500 ? 30 : 50;
    return starost > 5 ? Math.round(baza * 0.6) : baza;
  }

  if (vrstaVozila === 'teretno') {
    const baza = nosivostTona <= 3.5 ? 65 : 130;
    return starost > 10 ? Math.round(baza * 0.5) : baza;
  }

  if (entitet === 'RS') {
    // Porez u RS po zapremini motora i starosti
    let osnovniPorez = 50;
    if (ccm <= 1150) osnovniPorez = 35;
    else if (ccm <= 1600) osnovniPorez = 50;
    else if (ccm <= 2000) osnovniPorez = 100;
    else if (ccm <= 2500) osnovniPorez = 250;
    else osnovniPorez = 400;

    if (starost >= 10) return Math.round(osnovniPorez * 0.5);
    if (starost >= 5) return Math.round(osnovniPorez * 0.75);
    return osnovniPorez;
  }

  if (entitet === 'FBIH') {
    if (starost > 10) return 0;
    let osnovniPorez = 50;
    if (kw <= 55) osnovniPorez = 50;
    else if (kw <= 75) osnovniPorez = 80;
    else if (kw <= 100) osnovniPorez = 120;
    else osnovniPorez = 200;

    const umanjenje = starost > 5 ? 0.6 : 1.0;
    return Math.round(osnovniPorez * umanjenje * koefKantona);
  }

  // Brčko Distrikt
  if (starost >= 10) return 15;
  if (kw <= 66) return 30;
  if (kw <= 100) return 55;
  return 95;
}

// Cestarina / Naknada za javne puteve (tačni iznosi po ccm)
function getNaknadaZaPuteve(vrstaVozila, ccm, nosivostTona) {
  if (vrstaVozila === 'motocikl') {
    return ccm <= 125 ? 15 : 25;
  }
  if (vrstaVozila === 'teretno') {
    return nosivostTona <= 3.5 ? 95 : 190;
  }
  if (ccm <= 1000) return 50;
  if (ccm <= 1600) return 70;
  if (ccm <= 2000) return 90;
  if (ccm <= 2500) return 145;
  return 210;
}

// Naknada za vode i okoliš
function getEkoIVodaNaknada(entitet, vrstaVozila, ccm, gorivo, godiste) {
  const trenutnaGodina = new Date().getFullYear();
  const starost = Math.max(0, trenutnaGodina - godiste);

  if (vrstaVozila === 'motocikl') return { voda: 8, okolis: 5 };

  if (entitet === 'RS') {
    const voda = ccm <= 1600 ? 19.2 : ccm <= 2000 ? 28.8 : 43.2;
    const okolis = 5.0;
    return { voda, okolis };
  }

  if (entitet === 'FBIH') {
    if (gorivo === 'elektro') return { voda: 0, okolis: 0 };
    const baza = ccm <= 1600 ? 18 : ccm <= 2000 ? 25 : 35;
    const koefGoriva = gorivo === 'dizel' ? 1.25 : gorivo === 'hibrid' ? 0.7 : 1.0;
    const koefStarosti = starost > 12 ? 1.3 : starost > 6 ? 1.15 : 1.0;
    return { voda: 0, okolis: Math.round(baza * koefGoriva * koefStarosti) };
  }

  return { voda: 15, okolis: 5 };
}

export function izracunajRegistraciju({
  entitet,
  kantonId,
  vrstaVozila,
  kw,
  ccm,
  nosivostTona,
  godiste,
  gorivo,
  bonusFaktor,
  prvaRegistracija,
  dodaci
}) {
  const stavke = [];
  const trenutnaGodina = new Date().getFullYear();
  const starost = Math.max(0, trenutnaGodina - godiste);

  // 1. AO Osiguranje
  const osnovnaAO = getOsnovnaPremijaAO(vrstaVozila, kw, ccm, nosivostTona);
  const premijaAO = Math.round(osnovnaAO * bonusFaktor * 100) / 100;
  stavke.push({
    naziv: 'Obavezno osiguranje (AO)',
    opis: `Osnovica ${osnovnaAO} KM × koeficijent ${bonusFaktor}`,
    iznos: premijaAO
  });

  // 2. Tehnički pregled i Eko-test (sa godišnjom amortizacijom za nova vozila <= 2 god.)
  let puniTehnicki = 55;
  if (vrstaVozila === 'motocikl') puniTehnicki = 35;
  else if (vrstaVozila === 'teretno') puniTehnicki = nosivostTona <= 3.5 ? 75 : 95;
  else if (gorivo === 'dizel') puniTehnicki = 64;

  const cijenaTehnickog = starost <= 1 ? Math.round(puniTehnicki / 2) : puniTehnicki;
  stavke.push({
    naziv: 'Tehnički pregled i eko-test',
    opis: starost <= 1 ? 'Novo vozilo (godišnji prosjek za 24 mj.)' : 'Redovni godišnji tehnički pregled',
    iznos: cijenaTehnickog
  });

  // 3. Porez na motorna vozila
  const kanton = KANTONI_FBIH.find(k => k.id === kantonId);
  const porez = getPorezNaVozilo(
    entitet,
    vrstaVozila,
    kw,
    ccm,
    godiste,
    nosivostTona,
    kanton?.koefPoreza || 1
  );
  if (porez > 0) {
    stavke.push({
      naziv: 'Porez na motorno vozilo',
      opis: entitet === 'FBIH' ? `${kanton?.naziv || 'FBiH'}, ${godiste}. god.` : `${entitet}, ${godiste}. god.`,
      iznos: porez
    });
  }

  // 4. Cestarina (Naknada za ceste)
  const putevi = getNaknadaZaPuteve(vrstaVozila, ccm, nosivostTona);
  stavke.push({
    naziv: 'Cestarina (naknada za ceste)',
    opis: vrstaVozila === 'teretno' ? `Nosivost: ${nosivostTona} t` : `Zapremina: ${ccm} ccm`,
    iznos: putevi
  });

  // 5. Naknade za vode i okoliš
  const { voda, okolis } = getEkoIVodaNaknada(entitet, vrstaVozila, ccm, gorivo, godiste);
  if (voda > 0) {
    stavke.push({
      naziv: 'Naknada za vode',
      opis: 'Vodoprivredna naknada po zapremini motora',
      iznos: voda
    });
  }
  if (okolis > 0) {
    stavke.push({
      naziv: entitet === 'RS' ? 'Naknada za okoliš' : 'Posebna naknada za okoliš',
      opis: 'Zaštita životne sredine',
      iznos: okolis
    });
  }

  // 6. Administrativne takse, stiker i SPI
  if (entitet === 'RS') {
    stavke.push({
      naziv: 'Stiker, SPI i administrativne takse',
      opis: 'Stiker (4 KM) + Pomoć informacije SPI (8 KM) + Takse (2 KM)',
      iznos: 14
    });
  } else {
    stavke.push({
      naziv: 'Stiker naljepnica i administrativne takse',
      opis: 'MUP / BIHAMK takse i obrasci',
      iznos: entitet === 'FBIH' ? 25 : 20
    });
  }

  // 7. Prva registracija / Promjena vlasništva
  if (prvaRegistracija) {
    stavke.push({
      naziv: 'Nove registarske tablice i dokumenti',
      opis: 'Tablice (20 KM) + Potvrda o registraciji i vlasništvu',
      iznos: vrstaVozila === 'motocikl' ? 25 : 35
    });
  }

  // 8. Opcioni dodaci osiguranja
  if (dodaci.stakla && vrstaVozila !== 'motocikl') {
    stavke.push({
      naziv: 'Osiguranje stakala vozila',
      opis: 'Pokriće loma vjetrobranskog i bočnih stakala',
      iznos: vrstaVozila === 'teretno' ? 65 : 45
    });
  }
  if (dodaci.zastitaBonusa) {
    stavke.push({
      naziv: 'Zaštita bonusa',
      opis: 'Zadržavanje premijskog razreda u slučaju 1 štete',
      iznos: Math.round(premijaAO * 0.12)
    });
  }
  if (dodaci.pomocNaPutu) {
    stavke.push({
      naziv: 'Pomoć na putu (BiH + Evropa)',
      opis: 'Šlep služba i asistencija 24/7',
      iznos: 35
    });
  }
  if (dodaci.zeleniKarton) {
    stavke.push({
      naziv: 'Obrazac Zelenog kartona',
      opis: 'Međunarodna karta osiguranja',
      iznos: 5
    });
  }

  const ukupno = stavke.reduce((zbir, s) => zbir + s.iznos, 0);

  return {
    stavke,
    ukupno: Math.round(ukupno * 100) / 100,
    mjesecno: Math.round((ukupno / 12) * 100) / 100
  };
}