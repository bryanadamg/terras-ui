'use client';
'use strict';

// A confirm/cancel dialog — one press away from something you'd rather ask
// about first. Mirrors terras-erp's `ConfirmModal`, built the same way here: a
// composition of `Modal` + `Button`, not a new primitive.
//
// erp's own version has a fifth, unstyled "warning" button (its `xpConfirmBtn`
// falls through to the plain face for that variant — there is no orange button
// anywhere in erp). Reusing `ButtonTone` here instead of a separate enum keeps
// that the same non-decision: `tone: 'default'` IS the warning button, not a
// fifth tone this package would have to keep in step with `BTN_TONES`.

const React = require('react');
const Modal = require('./Modal');
const Button = require('./Button');
const S = require('./styles');

// Modal's title bar is one of the five `ShellTone` families; Button has only
// the four `BTN_TONES`. `default` is where they diverge — erp's "warning"
// dialog gets an amber bar over a plain (uncoloured) confirm button.
const TONE = {
    danger: { modal: 'red', button: 'danger' },
    primary: { modal: 'blue', button: 'primary' },
    success: { modal: 'green', button: 'success' },
    warning: { modal: 'amber', button: 'default' },
};

/**
 * @param {{
 *   title: React.ReactNode,
 *   message: React.ReactNode,
 *   onClose: () => void,
 *   onConfirm: () => void,
 *   confirmText?: string,
 *   cancelText?: string,
 *   tone?: 'danger'|'primary'|'success'|'warning',
 *   icon?: React.ReactNode,
 *   width?: number|string,
 *   confirmDisabled?: boolean,
 * }} props  — mount/unmount controlled, same as `Modal` (no `open` flag).
 */
function ConfirmModal(props) {
    const t = TONE[props.tone || 'danger'] || TONE.danger;
    const confirmText = props.confirmText || 'Confirm';
    const cancelText = props.cancelText || 'Cancel';

    return React.createElement(
        Modal,
        {
            title: props.title,
            icon: props.icon,
            tone: t.modal,
            onClose: props.onClose,
            modeless: true,
            layer: 3,
            width: props.width || 340,
            footer: React.createElement(
                React.Fragment,
                null,
                React.createElement(Button, { onClick: props.onClose }, cancelText),
                React.createElement(
                    Button,
                    { tone: t.button, disabled: !!props.confirmDisabled, onClick: function () { props.onConfirm(); props.onClose(); } },
                    confirmText.toUpperCase(),
                ),
            ),
        },
        React.createElement('p', { style: { margin: 0, padding: '8px 0', textAlign: 'center', fontFamily: S.font, fontSize: S.fs.base } }, props.message),
    );
}

// ── ConfirmProvider / useConfirm ─────────────────────────────────────────────
// erp's ConfirmContext: `window.confirm`, asked in the app's own chrome and
// awaited the same way — `if (!(await confirm({ … }))) return`. A "Delete …"
// question is asked twice, and the second dialog's button is held disabled for
// a moment: it sits exactly where the first one's was, so a double-click must
// not sail through both.

const SECOND_ARM_MS = 800;
const isDelete = (o) => /^delete\b/i.test(String(o.title || '').trim());
const ConfirmContext = React.createContext(null);

/**
 * Mount once, above everything that asks. Its dialog renders where it sits, so
 * if that is outside the element carrying the theme class, pass the class as
 * `className` (erp: 'ui-style-classic') — it wraps the dialog in a
 * `display: contents` box that only re-enters the token scope.
 *
 * @param {{
 *   children?: React.ReactNode,
 *   className?: string,
 *   icons?: { danger?: React.ReactNode, warning?: React.ReactNode, primary?: React.ReactNode, success?: React.ReactNode },
 *   labels?: { title?: string, confirm?: string, cancel?: string, secondTitle?: string, secondMessage?: string, secondConfirm?: string },
 * }} props
 */
function ConfirmProvider(props) {
    const L = Object.assign({
        title: 'Confirm Action',
        confirm: 'Confirm',
        cancel: 'Cancel',
        secondTitle: 'Delete — second warning',
        secondMessage: 'Are you sure? Deleted data cannot be recovered.',
        secondConfirm: 'Yes, delete',
    }, props.labels);
    const pendingState = React.useState(null);
    const pending = pendingState[0];
    const setPending = pendingState[1];
    const armedState = React.useState(true);
    const resolver = React.useRef(null);
    const labels = React.useRef(L);
    labels.current = L;

    const armTimer = React.useRef(null);
    React.useEffect(function () { return function () { clearTimeout(armTimer.current); }; }, []);

    // `held`: the second delete ask, whose button arms only after a moment.
    // Armed per question, so a confirm opened right after it starts live.
    const ask = React.useCallback(function (o, held) {
        return new Promise(function (resolve) {
            // A question asked over an open one: the first is answered "no"
            // rather than left awaiting forever.
            if (resolver.current) resolver.current(false);
            resolver.current = resolve;
            clearTimeout(armTimer.current);
            armedState[1](!held);
            if (held) armTimer.current = setTimeout(function () { armedState[1](true); }, SECOND_ARM_MS);
            setPending(o);
        });
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const confirm = React.useCallback(function (o) {
        return ask(o).then(function (ok) {
            const twice = o.twice === undefined ? isDelete(o) : !!o.twice;
            if (!ok || !twice) return ok;
            const l = labels.current;
            return ask({ title: l.secondTitle, message: l.secondMessage, confirmText: l.secondConfirm, tone: 'danger' }, true);
        });
    }, [ask]); // eslint-disable-line react-hooks/exhaustive-deps

    const settle = function (ok) {
        const resolve = resolver.current;
        resolver.current = null;
        setPending(null);
        if (resolve) resolve(ok);
    };

    const value = React.useMemo(function () { return { confirm: confirm }; }, [confirm]);
    const tone = pending ? pending.tone || 'danger' : 'danger';
    const dialog = pending ? React.createElement(ConfirmModal, {
        title: pending.title || L.title,
        message: pending.message,
        confirmText: pending.confirmText || L.confirm,
        cancelText: L.cancel,
        tone: tone,
        icon: props.icons ? props.icons[tone] : undefined,
        confirmDisabled: !armedState[0],
        // ConfirmModal closes itself after onConfirm; settle once, on the confirm.
        onConfirm: function () { settle(true); },
        onClose: function () { if (resolver.current) settle(false); },
    }) : null;

    return React.createElement(ConfirmContext.Provider, { value: value },
        props.children,
        dialog && props.className
            ? React.createElement('div', { className: props.className, style: { display: 'contents' } }, dialog)
            : dialog,
    );
}

/** `{ confirm }` — `confirm(options)` resolves true on the confirm button,
 *  false on Cancel / close / Escape. Throws outside a ConfirmProvider. */
function useConfirm() {
    const ctx = React.useContext(ConfirmContext);
    if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
    return ctx;
}

module.exports = ConfirmModal;
module.exports.ConfirmModal = ConfirmModal;
module.exports.ConfirmProvider = ConfirmProvider;
module.exports.useConfirm = useConfirm;
