'use client';
'use strict';

// The desktop app shell — erp's inset shell (globals.css), which crm and sku
// each carried a copy of: the Sidebar and the page as two cards on a darker
// desk. This file draws the desk and both cards and wires the Sidebar to its
// card (drawn width, approach growth, no right edge of its own); the CSS is
// chrome.css `.terras-shell*`.
//
// What it doesn't do: routing, the nav tree, remembering the pin, the header's
// contents, the phone layout (render MobileShell instead below 768px — the
// apps already branch on useIsMobile) and print.

const React = require('react');
const Sidebar = require('./Sidebar');

/**
 * @param {{
 *   sidebar: object,          // Sidebar props, passed through
 *   children?: React.ReactNode, // the page card's contents: AppHeader, the scrolling page, a status bar
 *   className?: string,
 *   style?: object,
 * }} props
 */
function AppFrame(props) {
    const sp = props.sidebar || {};
    const railRef = React.useRef(null);
    // The Sidebar reports the width it's drawn at (pinned or hover-opened) on
    // mount and on every change; the rail card sizes itself from it.
    const expandedState = React.useState(!sp.collapsed);

    return React.createElement(
        'div',
        { className: 'terras-shell' + (props.className ? ' ' + props.className : ''), style: props.style },
        React.createElement(
            'div',
            { ref: railRef, className: 'terras-shell-rail', 'data-expanded': String(expandedState[0]) },
            React.createElement(Sidebar, Object.assign({ approachDistance: 48 }, sp, {
                // The card owns the width; the Sidebar fills it in both states.
                width: '100%',
                collapsedWidth: '100%',
                // The card draws the edge; a second one here would double it.
                style: Object.assign({ borderRight: 'none' }, sp.style),
                onExpandedChange: function (expanded) {
                    expandedState[1](expanded);
                    if (sp.onExpandedChange) sp.onExpandedChange(expanded);
                },
                // Straight onto the card, not through state: it changes on every
                // pointer move in the approach zone.
                onApproach: function (p) {
                    if (railRef.current) railRef.current.style.setProperty('--terras-shell-approach', String(p));
                    if (sp.onApproach) sp.onApproach(p);
                },
            })),
        ),
        React.createElement('div', { className: 'terras-shell-main' }, props.children),
    );
}

module.exports = AppFrame;
module.exports.AppFrame = AppFrame;
