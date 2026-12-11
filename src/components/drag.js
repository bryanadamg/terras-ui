'use strict';

// Internal (no `exports` entry): the one-axis pointer drag behind swipe-to-
// dismiss on Toast and drag-to-close on BottomSheet.
//
// A drag only "takes" once the pointer has moved 6px along its axis and more
// along it than across, so a tap stays a click and a cross-axis gesture stays
// a scroll. The element also wants `touch-action` for the other axis (pan-y
// for a sideways swipe), or the browser claims the gesture as a scroll first.
//
// `onMove(d)` gets the offset along the axis; `onEnd(d, v)` the final offset
// and velocity in px/ms (both 0 if the browser cancelled the gesture). The
// click that follows a real drag is swallowed, so letting go over a button
// doesn't press it.

const React = require('react');

function useDrag(opts) {
    const latest = React.useRef(opts);
    latest.current = opts;
    const st = React.useRef(null);
    const swallow = React.useRef(false);

    const end = (cancelled) => {
        const s = st.current;
        st.current = null;
        if (!s || !s.live) return;
        swallow.current = true;
        latest.current.onEnd(cancelled ? 0 : s.d, cancelled ? 0 : s.v);
    };

    return {
        onPointerDown(e) {
            if (latest.current.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
            swallow.current = false;
            st.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, d: 0, v: 0, live: false };
        },
        onPointerMove(e) {
            const s = st.current;
            if (!s || s.id !== e.pointerId) return;
            const along = latest.current.axis === 'x' ? e.clientX - s.x : e.clientY - s.y;
            const across = latest.current.axis === 'x' ? e.clientY - s.y : e.clientX - s.x;
            if (!s.live) {
                if (Math.abs(along) < 6) return;
                if (Math.abs(across) > Math.abs(along)) { st.current = null; return; }
                s.live = true;
                e.currentTarget.setPointerCapture(e.pointerId);
            }
            s.v = (along - s.d) / Math.max(1, e.timeStamp - s.t);
            s.d = along;
            s.t = e.timeStamp;
            latest.current.onMove(along);
        },
        onPointerUp() { end(false); },
        onPointerCancel() { end(true); },
        onClickCapture(e) {
            if (!swallow.current) return;
            swallow.current = false;
            e.preventDefault();
            e.stopPropagation();
        },
    };
}

// A short tick on Android when a gesture crosses its commit point; iOS has no
// Vibration API and ignores it.
const tick = () => { if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(8); };

module.exports = { useDrag: useDrag, tick: tick };
