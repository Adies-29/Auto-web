/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { h } from './jsx.tsx';

export interface LiquidGlassOptions {
  radius?: number;
  strength?: number;
  bezel?: number;
  blur?: number;
  dispersion?: number;
  interactive?: boolean;
  tint?: 'none' | 'light' | 'dark';
  className?: string;
}

let uid = 0;

const isChromium =
  typeof navigator !== 'undefined' &&
  !!(navigator as Navigator & {
    userAgentData?: { brands: Array<{ brand: string }> };
  }).userAgentData?.brands.some((brand) => /Chromium/i.test(brand.brand));

function buildMap(width: number, height: number, radius: number, bezel: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return '';

  const image = context.createImageData(width, height);
  const cornerRadius = Math.min(radius, width / 2, height / 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - height / 2;
      const qx = Math.abs(px) - (width / 2 - cornerRadius);
      const qy = Math.abs(py) - (height / 2 - cornerRadius);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const length = Math.hypot(ox, oy);

      let distance: number;
      let nx = 0;
      let ny = 0;
      if (length > 0) {
        distance = cornerRadius - length;
        nx = ox / length;
        ny = oy / length;
      } else {
        distance = cornerRadius - Math.max(qx, qy);
        if (qx > qy) nx = 1;
        else ny = 1;
      }

      const edge = 1 - Math.min(Math.max(distance / bezel, 0), 1);
      const displacement = edge * edge * 127.5;
      const index = (y * width + x) * 4;
      image.data[index] = Math.round(127.5 - nx * Math.sign(px) * displacement);
      image.data[index + 1] = 128;
      image.data[index + 2] = Math.round(127.5 - ny * Math.sign(py) * displacement);
      image.data[index + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

function addInteraction(element: HTMLElement): void {
  const trackPointer = (event: PointerEvent): void => {
    const bounds = element.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    element.style.setProperty('--lg-x', `${x * 100}%`);
    element.style.setProperty('--lg-y', `${y * 100}%`);
    element.style.setProperty(
      '--lg-angle',
      `${135 + (x - 0.5) * 70 + (y - 0.5) * 30}deg`,
    );
  };
  const release = (): void => {
    element.classList.remove('is-pressed');
  };

  element.addEventListener('pointermove', trackPointer);
  element.addEventListener('pointerdown', (event) => {
    trackPointer(event);
    element.classList.add('is-pressed');
  });
  element.addEventListener('pointerup', release);
  element.addEventListener('pointercancel', release);
  element.addEventListener('pointerleave', release);
}

export function createLiquidGlass(
  children: Node | Node[],
  options: LiquidGlassOptions = {},
): HTMLElement {
  const {
    radius = 28,
    strength = 36,
    bezel = 22,
    blur = 2,
    dispersion = 0.12,
    interactive = true,
    tint = 'none',
    className = '',
  } = options;
  const id = `lg-${++uid}`;

  const root = (
    <div
      className={`liquid-glass liquid-glass--${tint} relative isolate ${className}`}
      style={`border-radius:${radius}px`}
    >
      <div className="liquid-glass__edge" aria-hidden="true" />
      <div className="relative z-10">{children}</div>
    </div>
  ) as HTMLElement;

  if (interactive) addInteraction(root);
  if (!isChromium) return root;

  const holder = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  holder.innerHTML = `
<svg width="0" height="0" xmlns="http://www.w3.org/2000/svg">
  <filter id="${id}" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="0" y="0">
    <feImage x="0" y="0" preserveAspectRatio="none" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="${strength * (1 + dispersion)}"
      xChannelSelector="R" yChannelSelector="B"/>
    <feColorMatrix type="matrix" result="red"
      values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="${strength}"
      xChannelSelector="R" yChannelSelector="B"/>
    <feColorMatrix type="matrix" result="green"
      values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="${strength * (1 - dispersion)}"
      xChannelSelector="R" yChannelSelector="B"/>
    <feColorMatrix type="matrix" result="blue"
      values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"/>
    <feBlend in="red" in2="green" mode="screen" result="rg"/>
    <feBlend in="rg" in2="blue" mode="screen"/>
    <feGaussianBlur stdDeviation="0.5"/>
  </filter>
</svg>`;
  root.prepend(holder);

  const filter = holder.querySelector('filter');
  const image = holder.querySelector('feImage');
  if (!filter || !image) return root;

  const update = (): void => {
    const width = root.offsetWidth;
    const height = root.offsetHeight;
    if (!width || !height) return;

    for (const element of [filter, image]) {
      element.setAttribute('width', String(width));
      element.setAttribute('height', String(height));
    }
    image.setAttribute('href', buildMap(width, height, radius, bezel));
  };

  new ResizeObserver(update).observe(root);
  update();

  const backdropFilter = `url(#${id}) blur(${blur}px) saturate(1.7) brightness(1.08)`;
  root.style.setProperty('backdrop-filter', backdropFilter);
  root.style.setProperty('-webkit-backdrop-filter', backdropFilter);
  return root;
}
