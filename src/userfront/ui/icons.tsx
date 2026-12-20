/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import autoLogoUrl from '../../assets/img/auto.png';
import { h } from './jsx.tsx';

export function createBrandLogo(sizeClass: string): HTMLImageElement {
  return (
    <img
      src={autoLogoUrl}
      alt=""
      aria-hidden="true"
      className={`${sizeClass} shrink-0 object-contain`}
    />
  ) as HTMLImageElement;
}

export function createArrowIconSvg(
  sizeClass: string,
  flipped: boolean = false,
): SVGElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      className={
        flipped ? `${sizeClass} shrink-0 -scale-x-100` : `${sizeClass} shrink-0`
      }
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ) as SVGElement;
}

export function createCloseIconSvg(sizeClass: string): SVGElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      className={`${sizeClass} shrink-0`}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ) as SVGElement;
}

export function createCheckIconSvg(sizeClass: string): SVGElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      className={`${sizeClass} shrink-0`}
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  ) as SVGElement;
}

export function createPlayStoreIconSvg(sizeClass: string): SVGElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`${sizeClass} shrink-0`}
    >
      <path d="M4.5 3.6c-.3.3-.5.8-.5 1.4v14c0 .6.2 1.1.5 1.4l.1.1 7.8-7.8v-.2L4.6 3.5l-.1.1Zm10.5 10.6-2.6-2.6v-.2l2.6-2.6.1.1 3.1 1.7c.9.5.9 1.3 0 1.8l-3.1 1.7-.1.1Zm-.1.1-2.5-2.5L4.6 19.6c.3.3.8.3 1.4 0l8.9-5.3ZM14.9 8.7 6 3.4c-.6-.3-1.1-.3-1.4 0l7.8 7.8 2.5-2.5Z" />
    </svg>
  ) as SVGElement;
}

export function createAppStoreIconSvg(sizeClass: string): SVGElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`${sizeClass} shrink-0`}
    >
      <path d="M16.36 12.76c.03 2.54 2.23 3.39 2.26 3.4-.02.06-.35 1.21-1.16 2.4-.7 1.03-1.43 2.05-2.58 2.07-1.13.02-1.49-.67-2.78-.67-1.29 0-1.69.65-2.76.69-1.11.04-1.95-1.11-2.66-2.14-1.45-2.1-2.56-5.93-1.07-8.52.74-1.29 2.06-2.1 3.49-2.12 1.09-.02 2.12.73 2.78.73.66 0 1.91-.9 3.22-.77.55.02 2.09.22 3.08 1.67-.08.05-1.84 1.07-1.82 3.26ZM14.2 6.45c.59-.71.99-1.7.88-2.69-.85.03-1.88.57-2.49 1.28-.55.63-1.02 1.64-.89 2.61.95.07 1.91-.48 2.5-1.2Z" />
    </svg>
  ) as SVGElement;
}
