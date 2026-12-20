/* eslint-disable @typescript-eslint/no-unused-vars, react-refresh/only-export-components */
const SVG_NS = 'http://www.w3.org/2000/svg';

const SVG_TAGS = new Set([
  'svg',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'g',
  'defs',
  'clipPath',
]);

export type JSXChild =
  | Node
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly JSXChild[];

export interface JSXProps {
  className?: string;
  class?: string;
  children?: JSXChild;
  ref?: (node: HTMLElement | SVGElement) => void;
  [key: string]: unknown;
}

export type JSXComponent<P = JSXProps> = (props: P) => Node;

export function Fragment(_props: object = {}): Node {
  return document.createDocumentFragment();
}

function appendChild(parent: Node, child: JSXChild): void {
  if (child === null || child === undefined || typeof child === 'boolean') {
    return;
  }
  if (Array.isArray(child)) {
    for (const item of child) {
      appendChild(parent, item);
    }
    return;
  }
  if (child instanceof Node) {
    parent.appendChild(child);
    return;
  }
  parent.appendChild(document.createTextNode(String(child)));
}

/**
 * Lightweight, zero-dependency JSX factory that compiles directly to native
 * DOM nodes (HTMLElement / SVGElement / DocumentFragment) — no React required.
 */
export function h(
  tag: string | typeof Fragment | JSXComponent,
  props: JSXProps | null,
  ...children: JSXChild[]
): Node {
  if (tag === Fragment) {
    const fragment = document.createDocumentFragment();
    appendChild(fragment, children);
    return fragment;
  }

  if (typeof tag === 'function') {
    return tag({ ...(props ?? {}), children });
  }

  const isSvg = SVG_TAGS.has(tag);
  const element = isSvg
    ? document.createElementNS(SVG_NS, tag)
    : document.createElement(tag);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;

      if (key === 'children') {
        continue;
      }

      if (key === 'ref' && typeof value === 'function') {
        (value as (node: Element) => void)(element);
        continue;
      }

      if (key === 'className' || key === 'class') {
        element.setAttribute('class', String(value));
        continue;
      }

      if (key === 'htmlFor') {
        element.setAttribute('for', String(value));
        continue;
      }

      if (key.startsWith('on') && typeof value === 'function') {
        const eventName = key.slice(2).toLowerCase();
        element.addEventListener(eventName, value as EventListener);
        continue;
      }

      if (value === true) {
        element.setAttribute(key, '');
      } else {
        element.setAttribute(key, String(value));
      }
    }
  }

  appendChild(element, children);
  return element;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    type Element = HTMLElement | SVGElement | DocumentFragment;
    interface IntrinsicAttributes {
      ref?: (node: HTMLElement | SVGElement) => void;
    }
    interface IntrinsicElements {
      [elemName: string]: Record<string, unknown>;
    }
  }
}
