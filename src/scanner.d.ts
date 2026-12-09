import type { RefObject } from 'react';

/** Keep a scan box focused for a keyboard-wedge scanner while `active`
 *  (default true), pulling stray printable keystrokes back into it. */
export declare function useScannerFocus(ref: RefObject<HTMLInputElement | null>, active?: boolean): void;
