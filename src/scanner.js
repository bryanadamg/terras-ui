'use client';
'use strict';

// Keyboard-wedge barcode scanners (USB or Bluetooth) type into whatever has
// focus. erp's hook, which sku carried a copy of. Camera scanning stays in the
// apps: it needs a decoder library, and this package carries none.

const React = require('react');

/**
 * Keeps a scan box ready: focuses it while `active`, and pulls any stray
 * printable keystroke (focus on the page body or a button) back into it —
 * focusing on keydown lands that same character in the box, so none is lost.
 * Keystrokes into another field, and shortcuts with Ctrl/Meta/Alt, are left alone.
 *
 * @param {{ current: HTMLInputElement | null }} ref
 * @param {boolean} [active=true]
 */
function useScannerFocus(ref, active) {
    const on = active === undefined ? true : active;
    React.useEffect(() => {
        if (!on) return undefined;
        if (ref.current) ref.current.focus();
        const onKey = (e) => {
            const el = document.activeElement;
            if (!ref.current || el === ref.current) return;
            if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
            if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
            ref.current.focus();
        };
        document.addEventListener('keydown', onKey, true);
        return () => document.removeEventListener('keydown', onKey, true);
    }, [ref, on]);
}

module.exports = { useScannerFocus: useScannerFocus };
