/* ------------------------------------------------------------------ */
/* DATA — ganti isi di bagian ini saja (nama, harga, link, gambar).    */
/* ------------------------------------------------------------------ */

// import obdImg from '@/assets/img/obd.png';

type StoreLink = { label: string; url: string };

const product = {
  name: 'AUTO Adapter Pro',
  tagline:
    'Adapter OBD-II WiFi yang menghubungkan mobil Anda ke aplikasi AUTO, untuk membaca data mesin dan kode gangguan langsung dari ponsel.',
  price: 150000, // dalam rupiah
  image: undefined as string | undefined, // isi dengan obdImg setelah ada fotonya
  specs: [
    { label: 'Koneksi', value: 'WiFi' },
    { label: 'Port', value: 'OBD-II, 16 pin' },
    { label: 'Aplikasi', value: 'AUTO' },
    { label: 'Fungsi', value: 'Data live, kode gangguan (DTC), diagnosis' },
    { label: 'Cocok untuk', value: 'Pemakaian harian dan pemantauan armada' },
  ],
  links: [
    { label: 'Beli di Shopee', url: 'https://shopee.co.id/' },
    { label: 'Tokopedia', url: 'https://www.tokopedia.com/' },
    { label: 'WhatsApp', url: 'https://wa.me/6280000000000' },
  ] as StoreLink[],
};

const steps = [
  {
    title: 'Colok ke port OBD-II',
    body: 'Port biasanya ada di bawah dashboard, di sisi setir.',
  },
  {
    title: 'Sambungkan lewat WiFi',
    body: 'Nyalakan mesin, sambungkan ponsel ke WiFi adapter, lalu buka aplikasi AUTO.',
  },
  {
    title: 'Pantau kondisi mobil',
    body: 'Lihat data live dan diagnosis masalah langsung di ponsel.',
  },
];

const faqs = [
  {
    q: 'Di mana letak port OBD-II?',
    a: 'Umumnya di bawah dashboard sisi pengemudi, sering dekat tuas kap mesin atau pedal. Bentuknya soket 16 pin trapesium.',
  },
  {
    q: 'Apakah cocok untuk semua mobil?',
    a: 'Umumnya mobil bensin produksi 2007 ke atas sudah punya port OBD-II. Cek bentuk soket di mobil Anda, atau hubungi kami lewat WhatsApp jika ragu.',
  },
  {
    q: 'Bagaimana dengan internet saat tersambung ke adapter?',
    a: 'Saat tersambung ke WiFi adapter, ponsel umumnya memakai jaringan adapter itu, sehingga internet berjalan lewat data seluler.',
  },
  {
    q: 'Apakah adapter aman dibiarkan terpasang?',
    a: 'Cabut adapter jika mobil tidak dipakai berhari-hari agar aki tidak terkuras.',
  },
];

/* ------------------------------------------------------------------ */

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

function ProductVisual() {
  return (
    <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-[2rem] bg-zinc-900 lg:min-h-[600px]">
      <div className="absolute left-6 top-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
        <span>OBD-II</span>
        <span className="h-px w-6 bg-white/25" />
        <span>WiFi</span>
      </div>

      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          className="relative h-full max-h-[520px] w-full object-contain p-10"
        />
      ) : (
        // Placeholder sampai foto produk tersedia
        <svg
          viewBox="0 0 64 64"
          aria-label="Foto produk menyusul"
          role="img"
          className="size-40 text-white/20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M10 24h44l-5 26H15z" strokeLinejoin="round" />
          <path d="M20 24v-6h24v6" strokeLinejoin="round" />
          {[22, 29, 36, 43].map((x) => (
            <path key={x} d={`M${x} 31v10`} strokeLinecap="round" />
          ))}
        </svg>
      )}
    </div>
  );
}

export default function PurchasePage() {
  const [primary, ...others] = product.links;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 sm:py-20">
      {/* Produk */}
      <section className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductVisual />
        </div>

        <div className="flex flex-col justify-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
            Adapter OBD-II
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2.5rem,5vw,4rem)] leading-[1.02] tracking-tight">
            {product.name}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-zinc-600">
            {product.tagline}
          </p>

          <p className="mt-8 text-4xl font-semibold tabular-nums tracking-tight">
            {rupiah.format(product.price)}
          </p>

          <dl className="mt-8 border-t border-zinc-300">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-zinc-300 py-3.5 text-sm"
              >
                <dt className="text-zinc-500">{spec.label}</dt>
                <dd className="font-medium text-zinc-900">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col gap-3">
            {primary && (
              <a
                href={primary.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center justify-center rounded-full bg-zinc-900 px-8 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
              >
                {primary.label}
              </a>
            )}
            {others.length > 0 && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 px-1 text-sm">
                <span className="text-zinc-500">Atau lewat</span>
                {others.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-zinc-900 underline decoration-zinc-400 underline-offset-4 transition-colors hover:decoration-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
            <p className="px-1 text-xs text-zinc-500">
              Harga dan stok mengikuti toko.
            </p>
          </div>
        </div>
      </section>

      {/* Cara pakai */}
      <section className="mt-24 sm:mt-32" aria-label="Cara pemasangan">
        <h2 className="max-w-md font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Terpasang dalam tiga langkah
        </h2>
        <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t border-zinc-900 pt-4">
              <span className="font-mono text-xs text-zinc-500">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section
        className="mt-24 grid gap-8 sm:mt-32 lg:grid-cols-[1fr_1.6fr] lg:gap-16"
        aria-label="Pertanyaan umum"
      >
        <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Pertanyaan umum
        </h2>
        <div className="divide-y divide-zinc-300 border-y border-zinc-300">
          {faqs.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-zinc-400 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-zinc-600">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}