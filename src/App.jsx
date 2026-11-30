import { useState, useMemo } from 'react';
import {
  Car,
  Truck,
  Bike,
  Calculator,
  ShieldCheck,
  MapPin,
  FileText,
  Bell,
  CheckCircle2,
  Building2,
  Sparkles,
  Copy,
  Check,
  ChevronDown,
  PhoneCall,
  X,
  Loader2
} from 'lucide-react';
import {
  VRSTE_VOZILA,
  BONUS_OPCIJE,
  KANTONI_FBIH,
  FAQ_LISTA,
  izracunajRegistraciju
} from './data/tarife';

const WEB3FORMS_ACCESS_KEY = '065ef157-be7b-4f4d-906b-de5b234eef17';

const BRZE_SNAGE = [
  { kw: 40, label: '40 kW (54 KS)' },
  { kw: 55, label: '55 kW (75 KS)' },
  { kw: 66, label: '66 kW (90 KS)' },
  { kw: 74, label: '74 kW (101 KS)' },
  { kw: 85, label: '85 kW (116 KS)' },
  { kw: 110, label: '110 kW (150 KS)' },
];

const BRZE_KUBIKAZE = [
  { ccm: 999, label: '1.0' },
  { ccm: 1390, label: '1.4' },
  { ccm: 1598, label: '1.6' },
  { ccm: 1968, label: '2.0' },
  { ccm: 2497, label: '2.5' },
  { ccm: 2993, label: '3.0' },
];

export default function App() {
  const [entitet, setEntitet] = useState('RS');
  const [kantonId, setKantonId] = useState('KS');
  const [vrstaVozila, setVrstaVozila] = useState('putnicko');
  const [kw, setKw] = useState(74);
  const [ccm, setCcm] = useState(1390);
  const [nosivostTona, setNosivostTona] = useState(1.2);
  const [godiste, setGodiste] = useState(2015);
  const [gorivo, setGorivo] = useState('benzin');
  const [bonusFaktor, setBonusFaktor] = useState(0.50);
  const [prvaRegistracija, setPrvaRegistracija] = useState(false);

  const [dodaci, setDodaci] = useState({
    stakla: false,
    zastitaBonusa: false,
    pomocNaPutu: false,
    zeleniKarton: true,
  });

  // UI stanja
  const [kopirano, setKopirano] = useState(false);
  const [otvorenFaq, setOtvorenFaq] = useState(0);
  const [gradZaPonudu, setGradZaPonudu] = useState('Trebinje');
  const [modalPonuda, setModalPonuda] = useState(false);
  const [telefonPonuda, setTelefonPonuda] = useState('');
  const [slanjePonude, setSlanjePonude] = useState(false);
  const [ponudaPoslata, setPonudaPoslata] = useState(false);

  const [kontaktPodsetnik, setKontaktPodsetnik] = useState('');
  const [datumIsteka, setDatumIsteka] = useState('');
  const [slanjePodsetnika, setSlanjePodsetnika] = useState(false);
  const [podsetnikPoslat, setPodsetnikPoslat] = useState(false);

  const rezultat = useMemo(() => {
    return izracunajRegistraciju({
      entitet,
      kantonId,
      vrstaVozila,
      kw: Number(kw) || 0,
      ccm: Number(ccm) || 0,
      nosivostTona: Number(nosivostTona) || 1,
      godiste: Number(godiste) || 2015,
      gorivo,
      bonusFaktor: Number(bonusFaktor),
      prvaRegistracija,
      dodaci,
    });
  }, [entitet, kantonId, vrstaVozila, kw, ccm, nosivostTona, godiste, gorivo, bonusFaktor, prvaRegistracija, dodaci]);

  const toggleDodatak = (kljuc) => {
    setDodaci((prev) => ({ ...prev, [kljuc]: !prev[kljuc] }));
  };

  const kopirajObracun = () => {
    const linije = [
      `AutoReg BiH – Obračun registracije (${entitet})`,
      `Vozilo: ${vrstaVozila.toUpperCase()} | ${kw} kW | ${ccm} ccm | ${godiste}. god.`,
      `-----------------------------------`,
      ...rezultat.stavke.map((s) => `• ${s.naziv}: ${s.iznos.toFixed(2)} KM`),
      `-----------------------------------`,
      `UKUPNO: ${rezultat.ukupno.toFixed(2)} KM (≈ ${rezultat.mjesecno.toFixed(2)} KM/mj.)`
    ].join('\n');

    navigator.clipboard.writeText(linije);
    setKopirano(true);
    setTimeout(() => setKopirano(false), 3000);
  };

  const handlePosaljiPonudu = async (e) => {
    e.preventDefault();
    if (!telefonPonuda.trim() || slanjePonude) return;

    setSlanjePonude(true);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Novi upit za registraciju – ${gradZaPonudu} (${rezultat.ukupno.toFixed(2)} KM)`,
          from_name: 'AutoReg BiH Kalkulator',
          Tip_zahtjeva: 'Zakazivanje tehničkog pregleda / Ponuda',
          Grad: gradZaPonudu,
          Telefon_klijenta: telefonPonuda,
          Entitet: entitet,
          Vrsta_vozila: vrstaVozila,
          Specifikacija: vrstaVozila === 'teretno'
            ? `${nosivostTona} t | ${ccm} ccm | ${godiste}. god. | ${gorivo}`
            : `${kw} kW | ${ccm} ccm | ${godiste}. god. | ${gorivo}`,
          Bonus_faktor: bonusFaktor,
          Prva_registracija: prvaRegistracija ? 'Da' : 'Ne',
          Izracunati_iznos: `${rezultat.ukupno.toFixed(2)} KM`
        }),
      });

      const data = await response.json();
      if (data.success) {
        setPonudaPoslata(true);
        setTimeout(() => {
          setPonudaPoslata(false);
          setModalPonuda(false);
          setTelefonPonuda('');
        }, 3000);
      } else {
        alert('Došlo je do greške pri slanju. Pokušajte ponovo.');
      }
    } catch {
      alert('Greška sa internet konekcijom. Provjerite mrežu i pokušajte ponovo.');
    } finally {
      setSlanjePonude(false);
    }
  };

  const handlePodsetnik = async (e) => {
    e.preventDefault();
    if (!kontaktPodsetnik.trim() || slanjePodsetnika) return;

    setSlanjePodsetnika(true);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Novi podsjetnik za registraciju (${entitet})`,
          from_name: 'AutoReg BiH Podsjetnik',
          Tip_zahtjeva: 'Podsjetnik za istek registracije',
          Kontakt_klijenta: kontaktPodsetnik,
          Datum_isteka: datumIsteka || 'Nije uneseno',
          Entitet: entitet,
          Vozilo: `${vrstaVozila} | ${kw} kW | ${ccm} ccm | ${godiste}. god.`,
          Procijenjena_cijena: `${rezultat.ukupno.toFixed(2)} KM`
        }),
      });

      const data = await response.json();
      if (data.success) {
        setPodsetnikPoslat(true);
        setTimeout(() => setPodsetnikPoslat(false), 5000);
        setKontaktPodsetnik('');
        setDatumIsteka('');
      } else {
        alert('Došlo je do greške pri aktivaciji podsjetnika.');
      }
    } catch {
      alert('Greška sa internet konekcijom. Pokušajte ponovo.');
    } finally {
      setSlanjePodsetnika(false);
    }
  };

  const getIkonaVozila = (id) => {
    if (id === 'teretno') return <Truck className="w-4 h-4" />;
    if (id === 'motocikl') return <Bike className="w-4 h-4" />;
    return <Car className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Zaglavlje */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-2 rounded-xl shadow-md shadow-blue-600/20">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight leading-none block">
                AutoReg <span className="text-blue-400">BiH</span>
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Kalkulator registracije • RS • FBiH • BD
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-full border border-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Tarife 2026
            </span>
          </div>
        </div>
      </header>

      {/* Glavni sadržaj */}
      <main className="max-w-5xl mx-auto px-4 py-6 sm:py-8 flex-1 w-full">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            AutoReg BiH – Kalkulator registracije vozila
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Unesite podatke iz saobraćajne dozvole i za 10 sekundi saznajte tačnu cijenu registracije po stavkama.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LIJEVA KOLONA: Forma za unos */}
          <div className="lg:col-span-7 space-y-5">
            {/* 1. Izbor entiteta i vrste vozila */}
            <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2.5">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  1. Područje registracije
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'RS', label: 'Republika Srpska' },
                    { id: 'FBIH', label: 'Federacija BiH' },
                    { id: 'BD', label: 'Brčko Distrikt' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEntitet(item.id)}
                      className={`py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                        entitet === item.id
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {entitet === 'FBIH' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Kanton (radi obračuna kantonalnog poreza)
                  </label>
                  <select
                    value={kantonId}
                    onChange={(e) => setKantonId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {KANTONI_FBIH.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.naziv}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-1">
                <label className="block text-xs font-medium text-slate-600 mb-2">
                  Kategorija vozila
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {VRSTE_VOZILA.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVrstaVozila(v.id)}
                      className={`flex items-center justify-center gap-2 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                        vrstaVozila === v.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {getIkonaVozila(v.id)}
                      <span>{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Tehnički podaci vozila */}
            <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Calculator className="w-4 h-4 text-blue-600" />
                2. Tehnički podaci iz saobraćajne dozvole
              </div>

              {vrstaVozila === 'teretno' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nosivost vozila (u tonama)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="40"
                    value={nosivostTona}
                    onChange={(e) => setNosivostTona(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-[11px] text-slate-400">
                    Npr. 0.8t (caddy), 1.5t (kombi), 7.5t (kamion)
                  </span>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-600">
                      Snaga motora (kW)
                    </label>
                    <span className="text-xs font-semibold text-blue-600">
                      ≈ {Math.round((Number(kw) || 0) * 1.36)} KS
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="600"
                    value={kw}
                    onChange={(e) => setKw(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {/* Brzi izbor snage */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {BRZE_SNAGE.map((item) => (
                      <button
                        key={item.kw}
                        type="button"
                        onClick={() => setKw(item.kw)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                          Number(kw) === item.kw
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Zapremina motora (ccm)
                </label>
                <input
                  type="number"
                  min="49"
                  max="15000"
                  value={ccm}
                  onChange={(e) => setCcm(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {/* Brzi izbor kubikaže */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {BRZE_KUBIKAZE.map((item) => (
                    <button
                      key={item.ccm}
                      type="button"
                      onClick={() => setCcm(item.ccm)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        Number(ccm) === item.ccm
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.label} L ({item.ccm} ccm)
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Godina proizvodnje
                  </label>
                  <input
                    type="number"
                    min="1970"
                    max="2026"
                    value={godiste}
                    onChange={(e) => setGodiste(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {vrstaVozila !== 'motocikl' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Vrsta goriva
                    </label>
                    <select
                      value={gorivo}
                      onChange={(e) => setGorivo(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="benzin">Benzin / Plin (TNG)</option>
                      <option value="dizel">Dizel</option>
                      <option value="hibrid">Hibrid</option>
                      <option value="elektro">Elektro</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Premijski razred (Bonus / Malus na polisi)
                </label>
                <select
                  value={bonusFaktor}
                  onChange={(e) => setBonusFaktor(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {BONUS_OPCIJE.map((opcija) => (
                    <option key={opcija.label} value={opcija.faktor}>
                      {opcija.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-3 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={prvaRegistracija}
                  onChange={(e) => setPrvaRegistracija(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-700">
                  Prva registracija u BiH ili promjena vlasništva (nove tablice i knjižice)
                </span>
              </label>
            </section>

            {/* 3. Dodatna pokrića */}
            <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                3. Dodatno osiguranje (opciono)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: 'zeleniKarton', label: 'Zeleni karton (+5 KM)' },
                  ...(vrstaVozila !== 'motocikl'
                    ? [{ id: 'stakla', label: `Osiguranje stakala (+${vrstaVozila === 'teretno' ? 65 : 45} KM)` }]
                    : []),
                  { id: 'pomocNaPutu', label: 'Pomoć na putu 24/7 (+35 KM)' },
                  { id: 'zastitaBonusa', label: 'Zaštita bonusa (+12% AO)' },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDodatak(d.id)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer ${
                      dodaci[d.id]
                        ? 'bg-blue-50 border-blue-500 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{d.label}</span>
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                        dodaci[d.id] ? 'bg-blue-600 text-white' : 'border border-slate-300'
                      }`}
                    >
                      {dodaci[d.id] ? '✓' : ''}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* DESNA KOLONA: Rezultat i Lead Generation */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            {/* Kartica sa ukupnim iznosom */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
              <div className="flex items-center justify-between text-slate-400 text-xs uppercase tracking-wider font-semibold">
                <span>Ukupna cijena registracije</span>
                <span className="bg-slate-800 text-blue-400 px-2.5 py-0.5 rounded-md">
                  {entitet}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                    {rezultat.ukupno.toFixed(2)}
                  </span>
                  <span className="text-xl font-bold text-blue-400 ml-1.5">KM</span>
                  <p className="text-xs font-medium text-emerald-400 mt-1">
                    ≈ {rezultat.mjesecno.toFixed(2)} KM / mjesečno (na 12 rata)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={kopirajObracun}
                  className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl border border-slate-700 transition cursor-pointer"
                  title="Kopiraj obračun za Viber / WhatsApp"
                >
                  {kopirano ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Kopirano!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopiraj</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Informativni obračun sa svim zakonskim taksama, polisom i tehničkim pregledom.
              </p>

              {/* Specifikacija po stavkama */}
              <div className="mt-5 pt-4 border-t border-slate-800 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  Specifikacija troškova:
                </div>
                {rezultat.stavke.map((s, idx) => (
                  <div key={idx} className="flex items-start justify-between text-sm gap-3">
                    <div>
                      <p className="text-slate-200 font-medium leading-snug">{s.naziv}</p>
                      <p className="text-[11px] text-slate-400">{s.opis}</p>
                    </div>
                    <span className="font-semibold text-white whitespace-nowrap">
                      {s.iznos.toFixed(2)} KM
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Monetizacija 1: Zakazivanje tehničkog pregleda */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-200">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Building2 className="w-4 h-4 text-blue-600" />
                Zakaži tehnički pregled bez čekanja
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Izaberi grad i zatraži ponudu (mogućnost plaćanja do 12 rata) od partnerskih stanica:
              </p>
              <div className="mt-3 flex gap-2">
                <select
                  value={gradZaPonudu}
                  onChange={(e) => setGradZaPonudu(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:outline-none"
                >
                  <option>Trebinje</option>
                  <option>Banja Luka</option>
                  <option>Sarajevo</option>
                  <option>Mostar</option>
                  <option>Tuzla</option>
                  <option>Bijeljina</option>
                  <option>Doboj</option>
                  <option>Brčko</option>
                </select>
                <button
                  type="button"
                  onClick={() => setModalPonuda(true)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-4 rounded-xl text-center transition cursor-pointer shadow-sm"
                >
                  Zatraži ponudu
                </button>
              </div>
            </div>

            {/* Monetizacija 2: Besplatan podsetnik za istek registracije */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Bell className="w-4 h-4 text-amber-500" />
                Besplatan podsjetnik za istek registracije
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Ostavi kontakt i datum isteka — javićemo ti 15 dana ranije sa najboljom ponudom.
              </p>
              {podsetnikPoslat ? (
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Podsjetnik je uspješno aktiviran!
                </div>
              ) : (
                <form onSubmit={handlePodsetnik} className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Viber broj ili Email..."
                      value={kontaktPodsetnik}
                      onChange={(e) => setKontaktPodsetnik(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="date"
                      value={datumIsteka}
                      onChange={(e) => setDatumIsteka(e.target.value)}
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      title="Datum isteka registracije"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={slanjePodsetnika}
                    className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    {slanjePodsetnika && <Loader2 className="w-4 h-4 animate-spin" />}
                    {slanjePodsetnika ? 'Aktiviranje...' : 'Aktiviraj besplatan podsjetnik'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* SEO FAQ Sekcija */}
        <section className="mt-12 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            Česta pitanja o registraciji vozila u BiH
          </h2>
          <div className="divide-y divide-slate-200">
            {FAQ_LISTA.map((faq, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOtvorenFaq(otvorenFaq === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-sm sm:text-base text-slate-800 hover:text-blue-600 transition cursor-pointer"
                >
                  <span>{faq.pitanje}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                      otvorenFaq === idx ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {otvorenFaq === idx && (
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.odgovor}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 mt-12 border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} AutoReg BiH. Sva prava zadržana.</p>
          <p className="text-slate-500 text-center sm:text-right">
            Obračun je informativnog karaktera. Za saradnju i oglašavanje stanica tehničkog pregleda kontaktirajte nas na autoreg.bih@gmail.com.
          </p>
        </div>
      </footer>

      {/* Modal za slanje upita (Lead Generation) */}
      {modalPonuda && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              type="button"
              onClick={() => setModalPonuda(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 text-blue-600 font-bold text-base">
              <PhoneCall className="w-5 h-5" />
              <span>Ponuda za registraciju – {gradZaPonudu}</span>
            </div>

            <div className="mt-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
              <p>
                <strong className="text-slate-800">Vozilo:</strong> {kw} kW, {ccm} ccm ({godiste}. god.)
              </p>
              <p>
                <strong className="text-slate-800">Procijenjeni iznos:</strong>{' '}
                <span className="text-blue-600 font-bold">{rezultat.ukupno.toFixed(2)} KM</span>
              </p>
            </div>

            {ponudaPoslata ? (
              <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-sm font-medium flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Upit je poslat! Partnerska agencija iz grada {gradZaPonudu} će vas kontaktirati ubrzo.</span>
              </div>
            ) : (
              <form onSubmit={handlePosaljiPonudu} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vaš broj telefona (Viber / WhatsApp)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="npr. 065 123 456"
                    value={telefonPonuda}
                    onChange={(e) => setTelefonPonuda(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={slanjePonude}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {slanjePonude && <Loader2 className="w-4 h-4 animate-spin" />}
                  {slanjePonude ? 'Slanje upita...' : 'Pošalji upit i rezerviši termin'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}