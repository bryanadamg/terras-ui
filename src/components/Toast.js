'use client';
'use strict';

// Transient feedback: the channel between an inline error (which belongs in the
// form that caused it) and a modal (which demands an answer). A mutation fired
// from a toolbar has nowhere else to report — pressing Save moved a row on the
// server and said nothing on screen.
//
// NOT for anything the user must act on. A toast that asks a question is a
// Modal wearing the wrong chrome; a toast carrying a validation message is an
// inline error that got lost.
//
// Merged from terras-erp's `shared/Toast.tsx` and terras-sku's local `ui/toast.tsx`.
// erp brought the progress toast; sku brought the close button, the visible cap,
// the per-tone durations and the role/aria split. Both keep their behaviour —
// the point of consolidating is that neither app loses what it had.
//
// Tones are the COLOUR words (`ToggleTone`, verbatim), not erp's
// success/danger/warning/info, because every other tone vocabulary in this
// package is colour words. The named methods below are what erp's call sites
// migrate onto, so nothing there re-decides a semantic.

const React = require('react');
const S = require('./styles');
const drag = require('./drag');

// Four at once is already more than anybody reads; past that the oldest goes. A
// queue would be worse — feedback that arrives after the action it describes has
// scrolled out of mind is noise.
const MAX_VISIBLE = 4;

// An error is read, not glanced at, so it stays roughly twice as long. Neither
// is a deadline: the close button is always there.
const DURATION = { green: 4000, blue: 4000, amber: 6000, red: 7000 };

const TONE_COLOR = {
    green: S.cssVar('status-green', '#2d7a2d'),
    red: S.cssVar('status-red', '#c00000'),
    amber: S.cssVar('status-amber', '#b8860b'),
    blue: S.cssVar('toast-blue', S.cssVar('status-blue', '#0058e6')),
};

// Fallback marks. erp draws these with bootstrap-icons and sku with lucide, and
// this package ships neither — so `icons` is a slot and these are what arrives
// when it is empty. Text, not a bundled SVG set: a wrong-looking icon is worse
// than a plain mark, and every app that cares passes its own.
const TONE_GLYPH = { green: '✓', red: '✕', amber: '!', blue: 'i' };

const ToastContext = React.createContext(null);

function useToast() {
    const ctx = React.useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used inside a ToastProvider');
    return ctx;
}

/**
 * @param {{ icons?: object, children?: React.ReactNode }} props
 *   `icons` maps a tone to a node — `{green, red, amber, blue}`. Any tone left
 *   out falls back to a text glyph.
 */
function ToastProvider(props) {
    const [toasts, setToasts] = React.useState([]);
    const nextId = React.useRef(1);
    // Timers live outside state so dismissing one doesn't reschedule the rest,
    // and so an unmount mid-flight doesn't leave a setState firing into nothing.
    const timers = React.useRef(new Map());

    const hold = React.useCallback((id) => {
        const timer = timers.current.get(id);
        if (timer) { clearTimeout(timer); timers.current.delete(id); }
    }, []);

    // Marked `leaving` first so it can slide out (chrome.css), then removed once
    // the exit has run. The removal timer shares the map so an unmount clears it.
    // Gone at once: a swiped toast has already flown off under the finger.
    const remove = React.useCallback((id) => {
        hold(id);
        setToasts((current) => current.filter((t) => t.id !== id));
    }, [hold]);

    const EXIT_MS = 180;
    const dismiss = React.useCallback((id) => {
        hold(id);
        setToasts((current) => current.map((t) => (t.id === id ? Object.assign({}, t, { leaving: true }) : t)));
        timers.current.set('out' + id, setTimeout(() => {
            timers.current.delete('out' + id);
            setToasts((current) => current.filter((t) => t.id !== id));
        }, EXIT_MS));
    }, [hold]);

    const arm = React.useCallback((id, tone) => {
        timers.current.set(id, setTimeout(() => dismiss(id), DURATION[tone] || DURATION.blue));
    }, [dismiss]);

    // Pointer or focus on a toast holds its timer (someone is reading it or
    // reaching for its action); leaving restarts the full duration. A running
    // progress toast has no timer to hold.
    const resume = React.useCallback((toast) => {
        if (!toast.sticky && !toast.leaving && !timers.current.has(toast.id)) arm(toast.id, toast.tone);
    }, [arm]);

    // The cap drops the OLDEST, but never a sticky one. A progress toast is the
    // record of a job that is still running: dropping it because four notices
    // arrived while it worked would strand that job with no UI at all.
    const push = React.useCallback((toast) => setToasts((current) => {
        const next = current.concat(toast);
        if (next.length <= MAX_VISIBLE) return next;
        let over = next.length - MAX_VISIBLE;
        return next.filter((t) => {
            if (over > 0 && !t.sticky) { over -= 1; return false; }
            return true;
        });
    }), []);

    // `opts.detail` is a second, quieter line; `opts.action` one text button
    // ("Undo", "View") that runs and then dismisses the toast.
    const show = React.useCallback((message, tone, opts) => {
        const t = DURATION[tone] ? tone : 'green';
        const o = opts || {};
        const id = nextId.current;
        nextId.current += 1;
        push({ id: id, tone: t, message: message, detail: o.detail, action: o.action });
        arm(id, t);
        return id;
    }, [push, arm]);

    // One toast created up front and mutated in place, instead of a toast per
    // completed unit of work. Sticky until it finishes or fails, so neither the
    // dismiss timer nor the cap can take it while the job is still running.
    const progress = React.useCallback((message, detail) => {
        const id = nextId.current;
        nextId.current += 1;
        push({ id: id, tone: 'blue', message: message, progress: 0, detail: detail, sticky: true });

        const patch = (fields) => setToasts((current) =>
            current.map((t) => (t.id === id ? Object.assign({}, t, fields) : t)));

        const settle = (finalMessage, tone) => {
            patch({ message: finalMessage, tone: tone, progress: null, detail: undefined, sticky: false });
            arm(id, tone);
        };

        return {
            update: (pct, nextDetail) => patch(Object.assign(
                { progress: Math.max(0, Math.min(100, pct)) },
                nextDetail === undefined ? null : { detail: nextDetail },
            )),
            finish: (finalMessage, tone) => settle(finalMessage, DURATION[tone] ? tone : 'green'),
            fail: (finalMessage) => settle(finalMessage, 'red'),
            dismiss: () => dismiss(id),
        };
    }, [push, arm, dismiss]);

    React.useEffect(() => {
        const pending = timers.current;
        return () => { pending.forEach(clearTimeout); pending.clear(); };
    }, []);

    const api = React.useMemo(() => ({
        show: show,
        success: (message, opts) => show(message, 'green', opts),
        error: (message, opts) => show(message, 'red', opts),
        warn: (message, opts) => show(message, 'amber', opts),
        info: (message, opts) => show(message, 'blue', opts),
        progress: progress,
        dismiss: dismiss,
    }), [show, progress, dismiss]);

    return React.createElement(
        ToastContext.Provider,
        { value: api },
        props.children,
        toasts.length === 0 ? null : React.createElement(
            'div',
            { className: 'terras-toast-viewport' },
            toasts.map((toast) => React.createElement(ToastPanel, {
                key: toast.id,
                toast: toast,
                icons: props.icons,
                onDismiss: () => dismiss(toast.id),
                onRemove: () => remove(toast.id),
                onHold: () => hold(toast.id),
                onResume: () => resume(toast),
            })),
        ),
    );
}

// Position, stacking and motion live in chrome.css (`.terras-toast-viewport` /
// `.terras-toast`): the z-index wants a `var()`, the motion keyframes and the
// phone layout a media query, none of which an inline style object can hold.
//
// The face is a white card, the same family as the phone's lists and stat
// tiles, with the tone as a stripe down its left edge: a 1px tone border plus a
// 3px inset shadow, so it follows the rounded corner without a pseudo-element.
function ToastPanel(props) {
    const toast = props.toast;
    const h = React.createElement;
    const color = TONE_COLOR[toast.tone] || TONE_COLOR.blue;
    const icon = (props.icons && props.icons[toast.tone]) || h(
        'span',
        { style: { fontWeight: 'bold', lineHeight: 1 }, 'aria-hidden': 'true' },
        TONE_GLYPH[toast.tone] || TONE_GLYPH.blue,
    );
    const quiet = S.cssVar('toast-text-2', '#4b5568');

    // Swipe sideways to dismiss: the card follows the finger and fades; past a
    // third of its width (or on a flick) it flies off, otherwise it springs back.
    // Painted straight onto the node, not through state, so the drag runs at
    // frame rate; React never sets `transform`/`opacity` here, so nothing fights it.
    const ref = React.useRef(null);
    const swipe = drag.useDrag({
        axis: 'x',
        disabled: toast.leaving,
        onMove: (d) => {
            const el = ref.current;
            props.onHold();
            el.style.transition = 'none';
            el.style.transform = 'translateX(' + d + 'px)';
            el.style.opacity = String(1 - 0.8 * Math.min(1, Math.abs(d) / el.offsetWidth));
        },
        onEnd: (d, v) => {
            const el = ref.current;
            const w = el.offsetWidth;
            if (Math.abs(d) > w / 3 || (Math.abs(d) > 20 && Math.abs(v) > 0.5)) {
                drag.tick();
                el.style.transition = 'transform 160ms ease-in, opacity 160ms ease-in';
                el.style.transform = 'translateX(' + (d < 0 ? -1 : 1) * (w + 24) + 'px)';
                el.style.opacity = '0';
                setTimeout(props.onRemove, 160);
            } else {
                el.style.transition = 'transform 220ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 220ms ease-out';
                el.style.transform = '';
                el.style.opacity = '';
                props.onResume();
            }
        },
    });
    const textButton = {
        flexShrink: 0, border: 'none', background: 'none', cursor: 'pointer',
        fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 1,
    };

    return h(
        'div',
        {
            ref: ref,
            onPointerDown: swipe.onPointerDown,
            onPointerMove: swipe.onPointerMove,
            onPointerUp: swipe.onPointerUp,
            onPointerCancel: swipe.onPointerCancel,
            onClickCapture: swipe.onClickCapture,
            className: toast.leaving ? 'terras-toast terras-toast-out' : 'terras-toast',
            onMouseEnter: props.onHold,
            onMouseLeave: props.onResume,
            onFocus: props.onHold,
            onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) props.onResume(); },
            // An error interrupts a screen reader; everything else waits its
            // turn — the same split the durations above make visually.
            role: toast.tone === 'red' ? 'alert' : 'status',
            'aria-live': toast.tone === 'red' ? 'assertive' : 'polite',
            style: {
                pointerEvents: 'auto',
                // Vertical pans still scroll the page; sideways is the swipe.
                touchAction: 'pan-y',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 8px 10px 13px',
                boxSizing: 'border-box',
                background: S.cssVar('toast-bg', '#ffffff'),
                border: '1px solid ' + S.cssVar('toast-border', '#d3dae8'),
                borderLeftColor: color,
                borderRadius: S.cssVar('radius', '8px'),
                boxShadow: 'inset 3px 0 0 ' + color + ', '
                    + S.cssVar('toast-shadow', '0 8px 24px rgba(15, 28, 63, 0.14), 0 1px 3px rgba(15, 28, 63, 0.08)'),
                fontFamily: S.font,
                fontSize: S.fs.base,
                color: S.cssVar('toast-text', '#0f1c3f'),
            },
        },
        // The glyph (or the app's icon, drawn in currentColor) takes the tone.
        h('span', { style: { flexShrink: 0, marginTop: 1, display: 'flex', color: color } }, icon),
        h(
            'div',
            { style: { flex: 1, minWidth: 0 } },
            h('div', { style: { fontWeight: 'bold' } }, toast.message),
            !toast.detail ? null : h('div', { style: { color: quiet, marginTop: 2 } }, toast.detail),
            // A thin track, not the shared ProgressBar: that is a data control
            // sized for a table cell, and inside a toast it outweighs the message.
            toast.progress == null ? null : h(
                'div',
                {
                    role: 'progressbar',
                    'aria-valuemin': 0,
                    'aria-valuemax': 100,
                    'aria-valuenow': Math.round(toast.progress),
                    style: { marginTop: 7, height: 4, borderRadius: 2, background: S.cssVar('toast-track', '#eef1f6'), overflow: 'hidden' },
                },
                h('div', { className: 'terras-toast-fill', style: { width: toast.progress + '%', height: '100%', borderRadius: 2, background: color } }),
            ),
        ),
        !toast.action ? null : h(
            'button',
            {
                type: 'button',
                onClick: () => { toast.action.onClick(); props.onDismiss(); },
                style: Object.assign({}, textButton, {
                    alignSelf: 'center', padding: '4px 6px', fontWeight: 'bold',
                    color: S.cssVar('toast-blue', S.cssVar('accent', '#1f4fd1')),
                }),
            },
            toast.action.label,
        ),
        h(
            'button',
            {
                type: 'button',
                onClick: props.onDismiss,
                title: 'Dismiss',
                'aria-label': 'Dismiss',
                style: Object.assign({}, textButton, { padding: 2, color: quiet, opacity: 0.7 }),
            },
            '✕',
        ),
    );
}

module.exports = ToastProvider;
module.exports.ToastProvider = ToastProvider;
module.exports.useToast = useToast;
module.exports.ToastContext = ToastContext;
