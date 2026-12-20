/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { h, Fragment } from './jsx.tsx';

export interface ClipLinesResult {
  node: DocumentFragment;
  inners: HTMLElement[];
}

export function createStackedClipLines(
  lines: readonly string[],
  dataAttr?: string,
): ClipLinesResult {
  const inners: HTMLElement[] = [];

  const node = (
    <>
      {lines.map((line) => {
        const extraAttr = dataAttr ? { [dataAttr]: '' } : {};
        return (
          <span className="clip-line">
            <span
              className="clip-inner"
              {...extraAttr}
              ref={(el) => {
                inners.push(el as HTMLElement);
              }}
            >
              {line}
            </span>
          </span>
        );
      })}
    </>
  ) as DocumentFragment;

  return { node, inners };
}

export interface ClipWordsResult {
  node: DocumentFragment;
  inners: HTMLElement[];
}

export function createClipWords(
  text: string,
  extraWordClass?: string,
): ClipWordsResult {
  const words = text.trim().split(/\s+/);
  const inners: HTMLElement[] = [];
  const innerClass = extraWordClass
    ? `clip-inner ${extraWordClass}`
    : 'clip-inner';

  const node = (
    <>
      {words.map((word, index) => (
        <>
          <span className="clip-word">
            <span
              className={innerClass}
              ref={(el) => {
                inners.push(el as HTMLElement);
              }}
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </>
      ))}
    </>
  ) as DocumentFragment;

  return { node, inners };
}
