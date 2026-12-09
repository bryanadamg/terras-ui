'use strict';

// A list down the left edge of one section panel, the selected item's detail
// beside it — terras-erp's Settings screens (components/settings/settingsParts.tsx:
// General's section menu, Access Control's users and roles, Database & Backups'
// section navigator). The list only picks what the panel shows, so it lives
// inside the same `FormSection` frame rather than in a box of its own; both
// halves scroll on their own, and the panel fills its parent's height.
//
//   <MasterDetail
//     icon={<i className="bi bi-gear" />} title="Profile" listWidth={200}
//     list={<nav>
//       <MasterDetailGroup icon={…}>You</MasterDetailGroup>
//       <MasterDetailItem selected={k === 'profile'} onClick={…}>Profile</MasterDetailItem>
//     </nav>}
//     detail={<DetailSection title="Weighing">…</DetailSection>}
//   />
//
// Which item is selected, and remembering it, stay with the app.

const React = require('react');
const S = require('./styles');
const FormSection = require('./FormSection');

/**
 * @param {{ icon?: React.ReactNode, title: React.ReactNode, right?: React.ReactNode,
 *           list: React.ReactNode, detail: React.ReactNode, listWidth?: number,
 *           style?: object }} props
 */
function MasterDetail(props) {
    // ponytail: fixed two-column layout, no phone stacking — erp's are desktop admin screens.
    return React.createElement(
        FormSection,
        {
            icon: props.icon,
            // Fixed header height: a header with a button and one without would
            // otherwise shift the body a few px when the title/actions change.
            title: React.createElement('span', { style: { display: 'inline-flex', alignItems: 'center', minHeight: 22 } }, props.title),
            right: props.right,
            style: Object.assign({ marginBottom: 0, display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }, props.style),
            bodyStyle: { padding: 0, flex: 1, minHeight: 0, overflow: 'auto', display: 'flex', flexDirection: 'column' },
        },
        React.createElement(
            'div',
            { style: { flex: 1, minHeight: 0, display: 'flex' } },
            React.createElement('div', {
                style: {
                    width: props.listWidth == null ? 320 : props.listWidth,
                    flexShrink: 0, minHeight: 0, display: 'flex', flexDirection: 'column',
                    background: S.cssVar('master-list-bg', '#f4f2ea'),
                    borderRight: '1px solid ' + S.cssVar('master-list-edge', '#d6d3c6'),
                },
            }, props.list),
            React.createElement('div', {
                style: {
                    flex: 1, minWidth: 0, overflow: 'auto', padding: '12px 16px',
                    display: 'flex', flexDirection: 'column', gap: 14,
                },
            }, props.detail),
        ),
    );
}

/**
 * One row of the list. Selected = the solid selection blue, the rest hover-tint
 * (chrome.css `.terras-master-row`). `dim` fades an inactive account / unused role.
 *
 * @param {{ selected: boolean, dim?: boolean, onClick: () => void,
 *           style?: object, children: React.ReactNode }} props
 */
function MasterDetailItem(props) {
    const selected = !!props.selected;
    const rest = Object.assign({}, props);
    delete rest.selected; delete rest.dim; delete rest.onClick; delete rest.style; delete rest.children;
    return React.createElement(
        'div',
        Object.assign({
            role: 'button',
            tabIndex: 0,
            'aria-pressed': selected,
            onClick: props.onClick,
            onKeyDown: function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); props.onClick(); }
            },
            className: selected ? undefined : 'terras-master-row',
            style: Object.assign({
                display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', cursor: 'pointer',
                borderBottom: '1px solid ' + S.cssVar('master-row-line', '#ebe8dd'),
                fontFamily: S.font, fontSize: S.fs.base,
                background: selected ? S.cssVar('master-row-selected-bg', '#316ac5') : undefined,
                color: selected ? S.cssVar('on-solid', '#ffffff') : undefined,
                opacity: props.dim && !selected ? 0.55 : 1,
            }, props.style),
        }, rest),
        props.children,
    );
}

/** Small uppercase heading over a group of list rows ("You", "Company"). */
function MasterDetailGroup(props) {
    return React.createElement(
        'div',
        {
            style: {
                display: 'flex', alignItems: 'center', gap: 6, padding: '10px 10px 4px',
                fontFamily: S.font, fontSize: S.fs.sm, fontWeight: 'bold', textTransform: 'uppercase',
                letterSpacing: 0.5, color: S.cssVar('master-group-text', '#6b6558'),
            },
        },
        props.icon || null,
        props.children,
    );
}

/** Uppercase caption + body — the unit the detail pane is built from. */
function DetailSection(props) {
    return React.createElement(
        'div',
        { style: props.style },
        React.createElement(
            'div',
            {
                style: {
                    display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6,
                    fontFamily: S.font, fontSize: S.fs.sm, fontWeight: 'bold', textTransform: 'uppercase',
                    letterSpacing: 0.5, color: S.cssVar('detail-caption', '#33475b'),
                },
            },
            props.title,
            props.right
                ? React.createElement('span', { style: { marginLeft: 'auto', fontWeight: 'normal', textTransform: 'none', letterSpacing: 0 } }, props.right)
                : null,
        ),
        props.children,
    );
}

/** One-line notice in a status-family tint, with an optional fix-it action. */
function Callout(props) {
    const f = props.tone || 'blue';
    return React.createElement(
        'div',
        {
            role: props.role,
            style: Object.assign({
                display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px',
                background: S.cssVar('chip-' + f + '-bg'),
                border: '1px solid ' + S.cssVar('chip-' + f + '-border'),
                color: S.cssVar('chip-' + f + '-text'),
                borderRadius: S.cssVar('radius-chip', '3px'),
                fontFamily: S.font, fontSize: S.fs.base,
            }, props.style),
        },
        props.icon ? React.createElement('span', { style: { fontSize: 13, display: 'inline-flex' } }, props.icon) : null,
        React.createElement('span', { style: { flex: 1 } }, props.children),
        props.action || null,
    );
}

module.exports = MasterDetail;
module.exports.MasterDetail = MasterDetail;
module.exports.MasterDetailItem = MasterDetailItem;
module.exports.MasterDetailGroup = MasterDetailGroup;
module.exports.DetailSection = DetailSection;
module.exports.Callout = Callout;
