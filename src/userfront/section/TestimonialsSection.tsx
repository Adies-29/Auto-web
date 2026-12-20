/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { h } from '../ui/jsx.tsx';
import { createEyebrow } from '../ui/sharedComponents.tsx';

export interface TestimonialsSectionRefs {
  section: HTMLElement;
  titleLines: HTMLElement[];
  cards: Array<{ revealWrap: HTMLElement; card: HTMLElement }>;
}

interface ShopProduct {
  name: string;
  description: string;
  /** Opsional. Kalau kosong, tampil placeholder "OBD-II". */
  image?: string;
  specs: ReadonlyArray<{ label: string; value: string }>;
  shopeeUrl: string;
  tokopediaUrl: string;
}

const SHOP_EYEBROW = 'Get your adapter';
const SHOP_TITLE_LINES: readonly [string, string] = [
  'Connect your car',
  'in minutes',
];
const SHOP_NOTE =
  'Kamu akan diarahkan ke halaman marketplace. Pastikan adaptor mendukung protokol OBD-II kendaraanmu.';

// TODO: ganti dengan data produk asli kamu (jangan isi spek yang belum terverifikasi).
const PRODUCT: ShopProduct = {
  name: 'OBDII by KINGBOLEN',
  description:
    'Adaptor OBD-II untuk membaca kode gangguan dan data kendaraan lewat AUTO Mobile.',
  image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0b6qDDDpRoyTsfjwuDrRs4x3Zm0gCjYL_w3wSwu4O4Q&s=10', // contoh: '/assets/produk.webp'
  specs: [
    { label: 'Tipe', value: 'ELM327 16 Pin' },
    { label: 'Koneksi', value: 'Wifi2.5' },
    { label: 'Protokol', value: 'ESM' },
    { label: 'Kompatibilitas', value: 'AUTO Mobile (Android)' },
  ],
  shopeeUrl: 'https://shopee.co.id/[link-produk-kamu]',
  tokopediaUrl: 'https://www.tokopedia.com/[link-produk-kamu]',
};

const BUY_BUTTON_CLASS =
  'group inline-flex flex-1 items-center justify-center gap-2 rounded-pill border border-black bg-black px-6 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2';

/**
 * Shop section (id="shop"): satu produk, gambar kiri, spek + tombol marketplace kanan.
 * Interface refs sama dengan versi testimonial agar animasi tidak berubah.
 */
export class TestimonialsSection {
  public render(): TestimonialsSectionRefs {
    const titleLines: HTMLElement[] = [];
    let revealWrap!: HTMLElement;
    let card!: HTMLElement;

    const section = (
      <section
        id="shop"
        aria-labelledby="shop-title"
        className="bg-background px-6 py-20 sm:px-10 sm:py-24"
      >
        {createEyebrow(SHOP_EYEBROW, 'dark')}

        <h2
          id="shop-title"
          className="mt-4 text-5xl font-medium leading-[0.95] tracking-[-0.02em] text-ink"
        >
          {SHOP_TITLE_LINES.map((line) => (
            // pb + -mb: ruang untuk huruf y/g tanpa mengubah jarak baris
            <span className="mb-[-0.14em] block overflow-hidden pb-[0.14em]">
              <span
                className="block will-change-transform"
                ref={(node) => {
                  titleLines.push(node as HTMLElement);
                }}
              >
                {line}
              </span>
            </span>
          ))}
        </h2>

        <div
          className="-mx-6 mt-14 will-change-transform sm:-mx-10"
          ref={(node) => {
            revealWrap = node as HTMLElement;
          }}
        >
          <article
            className="grid grid-cols-1 overflow-hidden rounded-card-lg  text-ink will-change-transform md:grid-cols-[0.9fr_1.1fr]"
            ref={(node) => {
              card = node as HTMLElement;
            }}
          >
            {/* Kiri: gambar */}
            <div className="flex h-64 items-center justify-center  p-6 md:h-auto md:min-h-[22rem]">
              {PRODUCT.image ? (
                <img
                  src={PRODUCT.image}
                  alt={PRODUCT.name}
                  loading="lazy"
                  className="max-h-72 w-full object-contain"
                />
              ) : (
                <span
                  className="text-5xl font-medium tracking-[-0.02em] text-ink-soft"
                  aria-hidden="true"
                >
                  OBD-II
                </span>
              )}
            </div>

            {/* Kanan: info, spek, tombol */}
            <div className="flex flex-col justify-center p-6 sm:px-8 sm:py-8">
              <h3 className="text-2xl font-medium leading-tight tracking-[-0.02em] text-ink sm:text-3xl">
                {PRODUCT.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {PRODUCT.description}
              </p>

              <dl className="mt-5 text-sm">
                {PRODUCT.specs.map((spec) => (
                  <div className="flex items-baseline justify-between gap-6 border-t border-hairline py-2.5">
                    <dt className="text-ink-soft">{spec.label}</dt>
                    <dd className="text-right text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={PRODUCT.shopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Beli ${PRODUCT.name} di Shopee`}
                  className={BUY_BUTTON_CLASS}
                >
                  Beli di Shopee
                  <span aria-hidden="true" 
                        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        >↗</span>
                </a>
                <a
                  href={PRODUCT.tokopediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Beli ${PRODUCT.name} di Tokopedia`}
                  className={BUY_BUTTON_CLASS}
                >
                  Beli di Tokopedia
                  <span aria-hidden="true" 
                        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        >↗</span>
                </a>
              </div>
            </div>
          </article>
        </div>

        <p className="mt-6 text-xs text-ink-soft">{SHOP_NOTE}</p>
      </section>
    ) as HTMLElement;

    return { section, titleLines, cards: [{ revealWrap, card }] };
  }
}