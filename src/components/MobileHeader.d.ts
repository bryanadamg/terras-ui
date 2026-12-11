import type { ReactElement, CSSProperties, ReactNode } from 'react';

export interface MobileHeaderProps {
  title: ReactNode;
  /** Small line above the title: a date, a record code, a count. */
  subtitle?: ReactNode;
  /** Given → a back button before the title. */
  onBack?: () => void;
  /** The back button's accessible name. Default 'Back'. */
  backLabel?: string;
  /** Default: a plain chevron. Any ReactNode — this package has no icon set. */
  backIcon?: ReactNode;
  /** Trailing slot: an avatar, a HeaderButton, an icon button. */
  right?: ReactNode;
  /** Under the title row, e.g. a SearchField that belongs to the whole screen. */
  children?: ReactNode;
  style?: CSSProperties;
}

/** A phone screen's one band: flat accent, dot matrix, large title. MobileShell's `header`. */
declare function MobileHeader(props: MobileHeaderProps): ReactElement;

export { MobileHeader };
export default MobileHeader;
