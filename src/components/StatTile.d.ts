import type { ReactElement, CSSProperties, ReactNode } from 'react';
import type { ChipFamily } from './types';

export interface StatTileProps {
  value: ReactNode;
  /** Smaller, grey, after the value: "jt", "/4", "d". */
  unit?: ReactNode;
  label: ReactNode;
  /** Tints the value in a status family (Chip's text colour). */
  family?: ChipFamily;
  style?: CSSProperties;
}

export interface StatGridProps {
  /** Equal columns. Default 3. */
  columns?: number;
  style?: CSSProperties;
  children: ReactNode;
}

/** A key figure on a small card. */
declare function StatTile(props: StatTileProps): ReactElement;
/** Equal-column grid of StatTiles. */
declare function StatGrid(props: StatGridProps): ReactElement;

export { StatTile, StatGrid };
export default StatTile;
