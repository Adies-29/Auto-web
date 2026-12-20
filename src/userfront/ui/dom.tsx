export interface ElementOptions {
  className?: string;
  text?: string;
  attrs?: Record<string, string>;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: ElementOptions,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (options?.className) {
    node.className = options.className;
  }
  if (options?.text !== undefined) {
    node.textContent = options.text;
  }
  if (options?.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) {
      node.setAttribute(key, value);
    }
  }
  return node;
}

export interface ClipLinesResult {
  inners: HTMLElement[];
}

/**
 * Appends stacked clip-mask lines to a heading or paragraph container.
 */
export function appendStackedClipLines(
  container: HTMLElement,
  lines: readonly string[],
  dataAttr?: string,
): ClipLinesResult {
  const inners: HTMLElement[] = [];

  for (const line of lines) {
    const outer = el('span', { className: 'clip-line' });
    const inner = el('span', {
      className: 'clip-inner',
      text: line,
      attrs: dataAttr ? { [dataAttr]: '' } : undefined,
    });
    outer.appendChild(inner);
    container.appendChild(outer);
    inners.push(inner);
  }

  return { inners };
}

/**
 * Appends word-level clip-mask spans (preserving spaces) inside a container.
 */
export function appendClipWords(
  container: HTMLElement,
  text: string,
  extraWordClass?: string,
): HTMLElement[] {
  const words = text.trim().split(/\s+/);
  const inners: HTMLElement[] = [];

  words.forEach((word, index) => {
    const outer = el('span', { className: 'clip-word' });
    const inner = el('span', {
      className: extraWordClass ? `clip-inner ${extraWordClass}` : 'clip-inner',
      text: word,
    });
    outer.appendChild(inner);
    container.appendChild(outer);
    if (index < words.length - 1) {
      container.appendChild(document.createTextNode(' '));
    }
    inners.push(inner);
  });

  return inners;
}
