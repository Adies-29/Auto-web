/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FooterColumn } from '../types/index.ts';
import { h } from '../ui/jsx.tsx';
import { createBrandLogo } from '../ui/icons.tsx';
import { GOOGLE_PLAY_URL } from '../config/storeLinks.ts';
import { createEyebrow, createPillLink } from '../ui/sharedComponents.tsx';

export interface FooterSectionRefs {
  section: HTMLElement;
  ctaWrap: HTMLElement;
  ctaLines: HTMLElement[];
  ctaArrow: HTMLElement;
}

const BRAND_NAME = 'AUTO Mobile';
const CTA_EYEBROW = 'Get the app';
const CTA_LINES: readonly [string, string] = ['Ready to', 'know your car?'];
const FOOTER_BG_IMAGE =
  'https://res.cloudinary.com/ppd2cqj8/image/upload/v1797753139/porsche.jpg';

const CONTACT_EMAIL = 'automobile@company.com';
const CONTACT_PHONE = '90293019238';
const CONTACT_ADDRESS = 'Jalan Raya Ambarowo 144, Tegal ';

const CTA_LABEL = 'Download App Now';

const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Diagnostics', href: '#diagnostics' },
      { label: 'Live Monitoring', href: '#vehicle-history' },
      { label: 'Maintenance', href: '#maintenance' },
      { label: 'Vehicle History', href: '#vehicle-history' },
    ],
  },
  {
    heading: 'Vehicle Care',
    links: [
      { label: 'OBD-II Overview', href: '#diagnostics' },
      { label: 'Service Planning', href: '#maintenance' },
      { label: 'Driver Experiences', href: '#testimonials' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'How It Works', href: '#diagnostics' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    heading: 'Account',
    links: [{ label: 'Login', href: '/admin/login' }],
  },
];

const COPYRIGHT_TEXT = '© 2026 AUTO Mobile. All rights reserved.';
const DISCLAIMER_TEXT =
  'OBD-II data is informational and does not replace confirmed mechanical diagnosis.';

/**
 * Deep-navy Footer (#contact) with Download Now CTA, store pills,
 * brand column, navigation columns, and copyright bar.
 */
export class FooterSection {
  public render(): FooterSectionRefs {
    const ctaLines: HTMLElement[] = [];

    const { link: ctaBtn, arrow: ctaArrow } = createPillLink(
      CTA_LABEL,
      'light',
      GOOGLE_PLAY_URL,
      { 'data-download-link': '' },
    );

    const ctaWrap = (
      <div className="flex flex-col items-start gap-3 will-change-transform sm:items-end">
        {ctaBtn}
      </div>
    ) as HTMLElement;

    const section = (
      <footer
        id="contact"
        className="relative isolate mt-3 overflow-hidden rounded-card-lg bg-brand-deep px-6 py-14 text-white sm:px-10 sm:py-16"
      >
        {/* Background foto */}
        <img
          src={FOOTER_BG_IMAGE}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        {/* Overlay biru gelap agar teks terbaca */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-brand-deep/90 via-brand-deep/70 to-brand-deep/95"
        />

        {/* CTA Band */}
        <div className="flex flex-col gap-8 border-b border-white/15 pb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {createEyebrow(CTA_EYEBROW, 'light')}
            <p className="mt-4 text-6xl font-medium leading-[0.92] tracking-[-0.02em]">
              {CTA_LINES.map((line) => (
                // pb + -mb memberi ruang untuk huruf y/g tanpa mengubah jarak baris
                <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
                  <span
                    className="block will-change-transform"
                    ref={(node) => {
                      ctaLines.push(node as HTMLElement);
                    }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </p>
          </div>
          {ctaWrap}
        </div>

        {/* Brand + navigation */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 lg:grid-cols-[1.6fr_repeat(4,1fr)] lg:gap-x-10">
          {/* Brand column */}
          <div className="col-span-2 max-w-[22rem] lg:col-span-1">
            <a
              href="#hero"
              className="inline-flex items-center gap-3 text-lg font-medium uppercase tracking-[0.2em] text-white"
            >
              {createBrandLogo('size-10')}
              <span>{BRAND_NAME}</span>
            </a>

            <address className="mt-6 space-y-1.5 border-t border-white/10 pt-5 text-xs not-italic leading-relaxed text-white/60">
              <p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="transition-colors hover:text-white"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${CONTACT_PHONE}`}
                  className="transition-colors hover:text-white"
                >
                  {CONTACT_PHONE}
                </a>
              </p>
              <p>{CONTACT_ADDRESS.trim()}</p>
            </address>
          </div>

          {/* Navigation columns */}
          {FOOTER_COLUMNS.map((col) => (
            <nav aria-label={col.heading}>
              <h3 className="text-[0.7rem] font-medium uppercase tracking-[0.22em] text-white/45">
                {col.heading}
              </h3>
              <ul className="mt-5 space-y-3.5 text-sm">
                {col.links.map((link) => (
                  <li>
                    <a
                      href={link.href}
                      className="text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 border-t border-white/15 pt-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{COPYRIGHT_TEXT}</p>
          <p className="text-xs text-white/50">{DISCLAIMER_TEXT}</p>
        </div>
      </footer>
    ) as HTMLElement;

    return { section, ctaWrap, ctaLines, ctaArrow };
  }
}