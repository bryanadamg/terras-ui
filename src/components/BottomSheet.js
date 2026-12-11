'use strict';

// A phone's quick-entry dialog: slides up over the screen it acts on (log a
// visit on the customer you are looking at) instead of opening a new page, so
// the rep keeps their place. The phone counterpart of Modal, with the same
// contract: render it while open, unmount it to close; `onClose` is wired to
// the scrim, Escape and the header's close action.
//
// Those three dismissals slide the sheet back down first and call `onClose`
// once it is gone. An app that unmounts it itself (after a save) closes it
// instantly: the result it shows next (a toast, an updated row) is the motion.
//
// Fixed to the viewport so it also covers MobileShell's header and tabs.

const React = require('react');
const S = require('./styles');
const drag = require('./drag');

const h = React.createElement;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), '
    + 'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * @param {{
 *   title: React.ReactNode,
 *   onClose?: () => void,            // scrim, Escape and the close action
 *   closeLabel?: React.ReactNode,    // the header's close action. Default 'Cancel'
 *   closeOnScrim?: boolean,          // default true; off for a form with unsaved input
 *   style?: object,
 *   children: React.ReactNode,
 * }} props
 */
function BottomSheet(props) {
    const panelRef = React.useRef(null);
    const titleId = React.useId();
    const [leaving, setLeaving] = React.useState(false);
    const close = function () {
        if (!props.onClose || leaving) return;
        const still = typeof window !== 'undefined' && window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (still) props.onClose(); else setLeaving(true);
    };
    // `onClose` fires on the exit animation's end; the timer covers an app
    // without chrome.css, where no animation runs and no end event comes.
    const done = React.useRef(false);
    const finish = function () { if (!done.current) { done.current = true; props.onClose(); } };

    // Drag the handle/title row down to close, like the scrim — so not when the
    // scrim is off (unsaved input) or there is no onClose. Painted straight onto
    // the nodes for frame rate; past 30% of the sheet or on a flick it carries
    // on down and closes, otherwise it springs back.
    const scrimRef = React.useRef(null);
    const pull = drag.useDrag({
        axis: 'y',
        disabled: !props.onClose || props.closeOnScrim === false || leaving,
        onMove: function (d) {
            const el = panelRef.current;
            el.style.transition = 'none';
            el.style.transform = 'translateY(' + (d > 0 ? d : Math.max(-12, d / 4)) + 'px)';
            scrimRef.current.style.opacity = String(1 - Math.min(1, Math.max(0, d) / el.offsetHeight));
        },
        onEnd: function (d, v) {
            const el = panelRef.current;
            const scrim = scrimRef.current;
            const motion = 'var(--terras-motion-exit, 180ms cubic-bezier(0.4, 0, 1, 1))';
            if (d > el.offsetHeight * 0.3 || (d > 20 && v > 0.5)) {
                drag.tick();
                el.style.transition = 'transform ' + motion;
                el.style.transform = 'translateY(100%)';
                scrim.style.transition = 'opacity ' + motion;
                scrim.style.opacity = '0';
                setTimeout(finish, 180);
            } else {
                el.style.transition = 'transform var(--terras-motion-enter, 260ms cubic-bezier(0.2, 0.9, 0.3, 1))';
                el.style.transform = '';
                scrim.style.transition = 'opacity 200ms ease-out';
                scrim.style.opacity = '';
            }
        },
    });

    React.useEffect(function () {
        if (!leaving) return undefined;
        const t = setTimeout(finish, 400);
        return function () { clearTimeout(t); };
    }, [leaving]);

    // Focus in on open, back to the opener on close (same as Modal). While open,
    // <html data-terras-sheet> sends a phone's toasts to the top of the screen
    // (chrome.css): at the bottom they would land on the sheet's form.
    React.useEffect(function () {
        const root = document.documentElement;
        root.setAttribute('data-terras-sheet', '');
        const prev = document.activeElement;
        const el = panelRef.current;
        if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
        return function () {
            root.removeAttribute('data-terras-sheet');
            if (prev && prev.focus && document.contains(prev)) prev.focus({ preventScroll: true });
        };
    }, []);

    const onKeyDown = function (e) {
        if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
        if (e.key !== 'Tab' || !panelRef.current) return;
        const nodes = panelRef.current.querySelectorAll(FOCUSABLE);
        if (!nodes.length) { e.preventDefault(); return; }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === panelRef.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };

    const FONT = S.cssVar('mobile-font', S.font);
    return h('div', {
        className: 'terras-sheet-root',
        style: { position: 'fixed', inset: 0, zIndex: S.cssVar('z-modal-1', '20000'), fontFamily: FONT },
    },
    h('div', {
        ref: scrimRef,
        className: leaving ? 'terras-sheet-scrim terras-sheet-scrim-out' : 'terras-sheet-scrim',
        'aria-hidden': true,
        onClick: props.closeOnScrim === false ? undefined : close,
        style: { position: 'absolute', inset: 0, background: 'rgba(10, 20, 45, 0.45)' },
    }),
    h('section', {
        ref: panelRef,
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': titleId,
        tabIndex: -1,
        onKeyDown: onKeyDown,
        className: leaving ? 'terras-sheet terras-sheet-out' : 'terras-sheet',
        onAnimationEnd: function (e) { if (leaving && e.target === e.currentTarget) finish(); },
        style: Object.assign({
            position: 'absolute', left: 0, right: 0, bottom: 0,
            maxHeight: '88%', overflowY: 'auto', boxSizing: 'border-box',
            background: S.cssVar('mobile-card-bg', '#ffffff'),
            color: S.cssVar('mobile-text', S.cssVar('win-text', '#0f1c3f')),
            borderRadius: '16px 16px 0 0',
            boxShadow: '0 -8px 30px rgba(0, 0, 0, 0.25)',
            padding: '8px 16px calc(20px + env(safe-area-inset-bottom, 0px))',
            outline: 'none',
        }, props.style),
    },
    // The grab handle and title row are the drag strip: `touch-action: none`
    // so the browser hands the gesture over instead of scrolling the sheet.
    h('div', {
        onPointerDown: pull.onPointerDown,
        onPointerMove: pull.onPointerMove,
        onPointerUp: pull.onPointerUp,
        onPointerCancel: pull.onPointerCancel,
        onClickCapture: pull.onClickCapture,
        style: { touchAction: 'none', margin: '-8px -16px 0', padding: '8px 16px 0' },
    },
    // Grab handle: says "this slides", not a control.
    h('div', { 'aria-hidden': true, style: { width: 40, height: 5, borderRadius: 3, background: S.cssVar('mobile-card-border', '#d3dae8'), margin: '0 auto 10px' } }),
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 } },
        h('h2', { id: titleId, style: { margin: 0, fontSize: 19, fontWeight: 700 } }, props.title),
        props.onClose ? h('button', {
            type: 'button',
            onClick: close,
            style: {
                minHeight: 44, padding: '0 4px', border: 'none', background: 'transparent', cursor: 'pointer',
                color: S.cssVar('accent', '#1f4fd1'), font: 'inherit', fontSize: 15, fontWeight: 600,
            },
        }, props.closeLabel || 'Cancel') : null)),
    props.children));
}

module.exports = BottomSheet;
module.exports.BottomSheet = BottomSheet;
