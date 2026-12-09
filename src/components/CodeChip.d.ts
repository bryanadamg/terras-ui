import type { CSSProperties, MouseEvent, ReactElement, ReactNode } from 'react';

export interface CodeChipProps {
  code: ReactNode;
  /** 1 (default): the code that identifies this row — bold, full size.
   *  2: a code pointing at another record — regular, muted, one step smaller. */
  tier?: 1 | 2;
  /** Tier 1 only: navy instead of near-black. */
  tone?: 'default' | 'accent';
  /** A code that jumps somewhere: a pale blue badge, the one boxed form. */
  link?: boolean;
  /** Shown only if it says something the code doesn't. */
  title?: string;
  style?: CSSProperties;
  className?: string;
  /** Takes the event, so a code in a clickable row can stop the row reacting. */
  onClick?: (e: MouseEvent) => void;
}

/** erp's identifier typography: a document or item code as unboxed monospace
 *  text, tiered by weight; a clipped code pops out whole on hover. */
declare function CodeChip(props: CodeChipProps): ReactElement;

export { CodeChip };
export default CodeChip;
