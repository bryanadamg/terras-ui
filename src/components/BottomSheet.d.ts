import type { ReactElement, CSSProperties, ReactNode } from 'react';

export interface BottomSheetProps {
  title: ReactNode;
  /** Wired to the scrim, Escape and the header's close action; called once the sheet has slid back down. */
  onClose?: () => void;
  /** The header's close action. Default 'Cancel'. */
  closeLabel?: ReactNode;
  /** Default true; turn off for a form with unsaved input. */
  closeOnScrim?: boolean;
  style?: CSSProperties;
  children: ReactNode;
}

/** Phone quick-entry dialog sliding up over the screen. Render while open, unmount to close (like Modal). */
declare function BottomSheet(props: BottomSheetProps): ReactElement;

export { BottomSheet };
export default BottomSheet;
