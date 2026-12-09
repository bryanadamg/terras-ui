'use strict';

// Permission chrome — terras-erp's shared/permissionChips.tsx and
// settings/PermissionsPicker.tsx. One chip and one section table build both the
// editable picker (a role's grants) and any read-only breakdown the app lays out
// from them, so the panel a role is configured in and the panel it is audited
// in read as one object.
//
// The chip is tinted by what the action does (create green / edit blue / delete
// red / print amber / view grey) so a destructive grant is findable without
// reading labels, and carries a glyph as well as colour so on/off survives for
// anyone who can't separate the tints.
//
// The permission catalogue (which sections, resources and actions exist), the
// fetch and the save stay in the app: the picker takes the grid as data and
// works on whatever key the app selects by (an id or a code).

const React = require('react');
const S = require('./styles');

const v = S.cssVar;
const CHIP_FS = 9.5;

// erp permissionMatrix.ts INTENT_BY_ACTION, plus crm's view_all / edit_all.
const INTENT_BY_ACTION = {
    create: 'create', create_pr: 'create', create_recipe: 'create',
    edit: 'edit', edit_all: 'edit', adjust: 'edit', move: 'edit', split: 'edit', stage: 'edit',
    log: 'edit', import: 'edit', update_status: 'edit', set_status: 'edit',
    receive_goods: 'edit', unmount: 'edit', start: 'edit',
    scan: 'edit', verify: 'edit', dispatch: 'edit',
    delete: 'delete', archive: 'delete', qc_reject: 'delete', close: 'delete', stop: 'delete',
    print: 'print', print_card: 'print', print_label: 'print', export: 'print',
    view: 'view', view_all: 'view',
};

const bareAction = function (code) {
    const s = String(code || '');
    const i = s.indexOf('.');
    return i === -1 ? s : s.slice(i + 1);
};

/** Intent of a bare action (`delete`) or a full code (`item.delete`); unknown → `edit`. */
function actionIntent(code) {
    return INTENT_BY_ACTION[bareAction(code)] || 'edit';
}

// 8px glyphs drawn in currentColor — the package carries no icon set.
const glyph = function (kind) {
    const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const parts = kind === 'locked'
        ? [
            React.createElement('path', Object.assign({ key: 's', d: 'M2.6 3.6V2.6a1.4 1.4 0 0 1 2.8 0v1' }, stroke, { strokeWidth: 1.1 })),
            React.createElement('rect', { key: 'b', x: 1.5, y: 3.6, width: 5, height: 3.9, rx: 0.6, fill: 'currentColor' }),
        ]
        : kind === 'off'
            ? [React.createElement('path', Object.assign({ key: 'd', d: 'M2 4h4' }, stroke))]
            : [React.createElement('path', Object.assign({ key: 'c', d: 'M1.5 4.2l1.7 1.6L6.5 2.2' }, stroke))];
    return React.createElement('svg', {
        width: 8, height: 8, viewBox: '0 0 8 8', 'aria-hidden': true,
        style: { flexShrink: 0, opacity: kind === 'off' ? 0.55 : 1 },
    }, parts);
};

/**
 * @param {{ label: React.ReactNode, code?: string, intent?: string,
 *           state: 'on'|'off'|'locked'|'static', direct?: boolean,
 *           title?: string, onClick?: () => void }} props
 */
function PermissionChip(props) {
    const intent = props.intent || actionIntent(props.code);
    const state = props.state;
    const on = state !== 'off';
    const interactive = state === 'on' || state === 'off';
    const t = function (part) { return v('perm-' + intent + '-' + part); };
    const direct = v('perm-direct', '#00006e');
    const style = {
        fontFamily: S.font,
        fontSize: CHIP_FS,
        lineHeight: 1.6,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        background: on ? t('bg') : v('perm-off-bg', '#f6f5f1'),
        border: '1px solid ' + (props.direct ? direct : on ? t('border') : v('perm-off-border', '#d5d1c6')),
        color: props.direct ? direct : on ? t('text') : v('perm-off-text', '#8d8779'),
        fontWeight: on ? 'bold' : 'normal',
        opacity: state === 'locked' ? 0.7 : 1,
        padding: '1px 6px',
        borderRadius: v('radius-chip', '3px'),
        whiteSpace: 'nowrap',
        cursor: interactive ? 'pointer' : 'default',
    };
    const mark = state === 'static' ? null : glyph(state);

    if (!interactive) return React.createElement('span', { title: props.title, style: style }, mark, props.label);
    return React.createElement('button', {
        type: 'button', 'aria-pressed': state === 'on', onClick: props.onClick, title: props.title, style: style,
    }, mark, props.label);
}

/**
 * One permission section as a bordered mini-table: header with the section name
 * and whatever the caller pins right, then one row per resource — the resource
 * stated once, its chips beside it.
 *
 * @param {{ title: React.ReactNode, right?: React.ReactNode,
 *           rows: Array<{ key: string, label: React.ReactNode, hint?: React.ReactNode, chips: React.ReactNode }>,
 *           labelWidth?: number|string, rowPaddingLeft?: number,
 *           onHeaderClick?: () => void, expanded?: boolean, headerActive?: boolean, style?: object }} props
 */
function PermissionSectionTable(props) {
    const headerActive = props.headerActive !== false;
    const clickable = !!props.onHeaderClick;
    return React.createElement(
        'div',
        {
            style: Object.assign({
                border: '1px solid ' + v('perm-section-border', '#c0bdb5'),
                background: v('table-bg', '#ffffff'),
                overflow: 'hidden',
                // Never let a flex-column parent squash a section to its first row.
                flexShrink: 0,
            }, props.style),
        },
        React.createElement(
            'div',
            {
                onClick: props.onHeaderClick,
                tabIndex: clickable ? 0 : undefined,
                'aria-expanded': clickable && props.expanded != null ? props.expanded : undefined,
                onKeyDown: clickable ? function (e) {
                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); props.onHeaderClick(); }
                } : undefined,
                style: {
                    display: 'flex', alignItems: 'center', gap: 5,
                    background: headerActive ? v('perm-section-head-bg', '#eef1f5') : v('perm-section-head-idle-bg', '#f4f3ef'),
                    borderBottom: '1px solid ' + v('perm-section-head-line', '#b8c2cc'),
                    padding: '5px 12px',
                    cursor: clickable ? 'pointer' : 'default',
                },
            },
            React.createElement('span', {
                style: {
                    fontFamily: S.font, fontSize: S.fs.sm, fontWeight: 'bold', color: v('perm-section-title', '#33475b'),
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    display: 'flex', alignItems: 'center', gap: 5,
                },
            }, props.title),
            props.right
                ? React.createElement('span', { style: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 } }, props.right)
                : null,
        ),
        React.createElement(
            'table',
            { style: { width: '100%', borderCollapse: 'collapse' } },
            React.createElement(
                'tbody',
                null,
                // Zebra: with no header row and two ragged-height cells, the
                // stripe is what ties a label to its chips.
                (props.rows || []).map(function (r, i) {
                    return React.createElement(
                        'tr',
                        { key: r.key, style: { background: i % 2 === 0 ? v('table-bg', '#fff') : v('row-stripe-sub', '#fbfaf7') } },
                        React.createElement('td', {
                            style: {
                                fontFamily: S.font, fontSize: S.fs.sm, color: v('win-text', '#000000'),
                                lineHeight: 1.5,
                                padding: '6px 10px',
                                paddingLeft: props.rowPaddingLeft == null ? 12 : props.rowPaddingLeft,
                                width: props.labelWidth == null ? '38%' : props.labelWidth,
                                verticalAlign: 'top',
                                borderRight: '1px solid ' + v('perm-label-line', '#e6e3db'),
                            },
                        },
                        r.label,
                        r.hint ? React.createElement('div', { style: { fontStyle: 'italic', color: v('perm-hint', '#9a948a'), fontSize: S.fs.xs } }, r.hint) : null),
                        React.createElement('td', { style: { padding: '5px 10px' } },
                            React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 4 } }, r.chips)),
                    );
                }),
            ),
        ),
    );
}

/** Granted-of-total pill for a section header. */
function PermissionCountPill(props) {
    const g = props.granted;
    return React.createElement('span', {
        style: {
            fontFamily: S.font,
            fontSize: S.fs.xs,
            color: g ? v('perm-count-text', '#1a3d7a') : v('perm-count-idle-text', '#8b8578'),
            background: v('table-bg', '#ffffff'),
            border: '1px solid ' + (g ? v('perm-count-border', '#a9bdd6') : v('perm-count-idle-border', '#d5d1c6')),
            borderRadius: v('radius-chip', '3px'),
            padding: '0 4px',
            fontWeight: 'normal',
        },
    }, g + ' / ' + props.total);
}

// erp's rule: `<resource>.view` is the base read grant every other action on the
// row needs (route guards and list GETs check it), so any other action on a row
// requires that row's view.
function viewRequires(action, row) {
    if (bareAction(action.code) === 'view') return [];
    const view = row.actions.find(function (a) { return bareAction(a.code) === 'view'; });
    return view ? [view.value] : [];
}

/**
 * The editable grid: one section table per section, one row per resource, a
 * chip per action. Granting an action also grants what it `requires`; a grant
 * stays locked on while another grant requires it; on render, any required
 * grant missing from `value` is added (heals grants saved before the rule).
 * `locked` grants (role-inherited, on a user) show locked and can't be toggled.
 *
 * @param {{
 *   sections: Array<{ key: string, title: React.ReactNode, rows: Array<{
 *     key: string, label: React.ReactNode, hint?: React.ReactNode,
 *     actions: Array<{ value: string, label: React.ReactNode, code?: string, intent?: string, title?: string }> }> }>,
 *   value: string[], onChange: (value: string[]) => void, locked?: string[],
 *   requires?: (action, row) => string[], labelWidth?: number|string,
 *   emptyText?: React.ReactNode, style?: object,
 * }} props
 */
function PermissionPicker(props) {
    const value = props.value || [];
    const locked = props.locked || [];
    const requires = props.requires || viewRequires;
    const sections = (props.sections || [])
        .map(function (s) {
            return Object.assign({}, s, { rows: s.rows.filter(function (r) { return r.actions && r.actions.length; }) });
        })
        .filter(function (s) { return s.rows.length; });

    const collapsedState = React.useState({});
    const collapsed = collapsedState[0];
    const setCollapsed = collapsedState[1];

    const sel = new Set(value);
    const lock = new Set(locked);
    const index = new Map();
    sections.forEach(function (s) {
        s.rows.forEach(function (r) { r.actions.forEach(function (a) { index.set(a.value, { a: a, r: r }); }); });
    });
    const needs = function (val) {
        const e = index.get(val);
        return e ? requires(e.a, e.r).filter(function (x) { return x !== val && index.has(x); }) : [];
    };
    // Every grant some granted (or locked) grant depends on.
    const required = new Set();
    sel.forEach(function (s) { needs(s).forEach(function (x) { required.add(x); }); });
    lock.forEach(function (s) { needs(s).forEach(function (x) { required.add(x); }); });
    const missing = [];
    required.forEach(function (x) { if (!sel.has(x) && !lock.has(x)) missing.push(x); });

    // Only ever adds what an existing grant already implies, so it can't loop
    // and can't widen access past what the grants say.
    const missingKey = missing.join('\u0000');
    React.useEffect(function () {
        if (missing.length) props.onChange(value.concat(missing));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [missingKey]);

    const toggle = function (val) {
        if (lock.has(val)) return;
        if (sel.has(val)) {
            if (required.has(val)) return;
            props.onChange(value.filter(function (x) { return x !== val; }));
            return;
        }
        const add = [val];
        needs(val).forEach(function (x) { if (!sel.has(x) && !lock.has(x) && add.indexOf(x) === -1) add.push(x); });
        props.onChange(value.concat(add));
    };

    const setAll = function (vals, on) {
        const toggleable = vals.filter(function (x) { return !lock.has(x); });
        if (on) {
            const add = toggleable.filter(function (x) { return !sel.has(x); });
            if (add.length) props.onChange(value.concat(add));
        } else {
            const drop = new Set(toggleable);
            props.onChange(value.filter(function (x) { return !drop.has(x); }));
        }
    };

    const linkBtn = function (label, onClick, disabled) {
        return React.createElement('button', {
            type: 'button',
            disabled: disabled,
            onClick: function (e) { e.stopPropagation(); onClick(); },
            style: {
                fontFamily: S.font, fontSize: S.fs.xs,
                background: 'none', border: 'none', padding: '0 3px',
                color: disabled ? v('perm-link-disabled', '#a9a396') : v('perm-link', '#00006e'),
                textDecoration: disabled ? 'none' : 'underline',
                cursor: disabled ? 'default' : 'pointer',
            },
        }, label);
    };

    // No maxHeight: a scroll box inside a modal's own scroll hides whole sections below the fold.
    return React.createElement(
        'div',
        {
            style: Object.assign({
                background: v('perm-picker-bg', '#f7f6f2'),
                border: '1px solid ' + v('perm-picker-border', '#b0a898'),
                padding: 6, display: 'flex', flexDirection: 'column', gap: 8,
            }, props.style),
        },
        sections.map(function (section) {
            const vals = [];
            section.rows.forEach(function (r) { r.actions.forEach(function (a) { vals.push(a.value); }); });
            const isCollapsed = !!collapsed[section.key];
            const toggleable = vals.filter(function (x) { return !lock.has(x); });
            const granted = vals.filter(function (x) { return sel.has(x) || lock.has(x); }).length;
            const allOn = toggleable.length > 0 && toggleable.every(function (x) { return sel.has(x); });

            const rows = isCollapsed ? [] : section.rows.map(function (r) {
                return {
                    key: r.key,
                    label: r.label,
                    hint: r.hint,
                    chips: r.actions.map(function (a) {
                        const inherited = lock.has(a.value);
                        const pinned = !inherited && required.has(a.value);
                        const name = a.title || a.code || a.value;
                        return React.createElement(PermissionChip, {
                            key: a.value,
                            label: a.label,
                            code: a.code,
                            intent: a.intent,
                            state: inherited || pinned ? 'locked' : sel.has(a.value) ? 'on' : 'off',
                            onClick: function () { toggle(a.value); },
                            title: inherited ? name + ' — granted by the role, can’t be removed here'
                                : pinned ? name + ' — required by other grants'
                                    : name,
                        });
                    }),
                };
            });

            return React.createElement(PermissionSectionTable, {
                key: section.key,
                headerActive: granted > 0,
                expanded: !isCollapsed,
                onHeaderClick: function () {
                    setCollapsed(function (prev) {
                        const next = Object.assign({}, prev);
                        next[section.key] = !prev[section.key];
                        return next;
                    });
                },
                labelWidth: props.labelWidth == null ? 160 : props.labelWidth,
                title: React.createElement(
                    React.Fragment,
                    null,
                    React.createElement('span', { 'aria-hidden': true, style: { fontSize: 8, color: v('perm-caret', '#5a6472') } }, isCollapsed ? '▶' : '▼'),
                    section.title,
                    React.createElement(PermissionCountPill, { granted: granted, total: vals.length }),
                ),
                right: React.createElement(
                    React.Fragment,
                    null,
                    linkBtn('All', function () { setAll(vals, true); }, allOn || !toggleable.length),
                    React.createElement('span', { style: { color: v('perm-sep', '#c3bfb3'), fontSize: S.fs.xs } }, '|'),
                    linkBtn('Clear', function () { setAll(vals, false); }, !toggleable.some(function (x) { return sel.has(x); })),
                ),
                rows: rows,
            });
        }),
        sections.length
            ? null
            : React.createElement('div', {
                style: { fontFamily: S.font, fontSize: S.fs.sm, padding: 8, color: v('perm-empty-text', '#888888'), fontStyle: 'italic' },
            }, props.emptyText == null ? 'No permissions defined' : props.emptyText),
    );
}

module.exports = PermissionPicker;
module.exports.PermissionPicker = PermissionPicker;
module.exports.PermissionChip = PermissionChip;
module.exports.PermissionSectionTable = PermissionSectionTable;
module.exports.PermissionCountPill = PermissionCountPill;
module.exports.actionIntent = actionIntent;
module.exports.viewRequires = viewRequires;
