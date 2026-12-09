// Mini me: a pixel Ashley who appears on top of ashley_girgis.exe once the page
// loads, grows a sunflower, and uses it as a pointer. With a mouse she becomes the
// cursor, holding the sunflower on the pointer wherever it goes. On touch screens,
// or when the mouse leaves the page, she runs alongside as the reader scrolls or
// switches tabs and points at whatever window is in view.
(function () {
    const root = document.documentElement;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Sprite units: feet at (0, 0), y up is negative. The right arm hangs from the
    // shoulder at (9.5, -34) and holds the sunflower; it is rotated to point.
    const SHOULDER = { x: 9.5, y: -34 };
    const FEET = { x: 40, y: 64 };   // feet position inside the 80 x 68 viewBox
    const HEADROOM = 55;             // feet to the top of her hair
    const REACH = 36;                // shoulder to the centre of the sunflower

    function spriteSVG() {
        let petals = '';
        for (let i = 0; i < 10; i++) {
            petals += `<rect x="-2" y="-9" width="4" height="6" rx="1" fill="${i % 2 ? '#ffb000' : '#ffc93c'}" stroke="#c98400" stroke-width="0.6" transform="rotate(${i * 36})"/>`;
        }
        return `
        <svg class="mm-svg" viewBox="-40 -64 80 68" aria-hidden="true" focusable="false">
            <g class="mm-flip">
                <g class="mm-body">
                    <rect x="-8" y="-50" width="16" height="23" fill="#1b1414"/>
                    <g class="mm-leg mm-leg-l">
                        <rect x="-6" y="-21" width="5" height="17" fill="#2a2a3a"/>
                        <rect x="-7" y="-4" width="6" height="4" fill="#111"/>
                    </g>
                    <g class="mm-leg mm-leg-r">
                        <rect x="1" y="-21" width="5" height="17" fill="#2a2a3a"/>
                        <rect x="1" y="-4" width="6" height="4" fill="#111"/>
                    </g>
                    <rect x="-8" y="-37" width="16" height="17" fill="#1f1f2a"/>
                    <rect x="-3" y="-37" width="6" height="15" fill="#8a5cc7"/>
                    <rect x="-1" y="-30" width="2" height="2" fill="#ffc93c"/>
                    <rect x="-11" y="-36" width="3" height="12" fill="#1f1f2a"/>
                    <rect x="-11" y="-24" width="3" height="3" fill="#c68a62"/>
                    <rect x="-2" y="-39" width="4" height="2" fill="#c68a62"/>
                    <rect x="-6" y="-50" width="12" height="11" fill="#c68a62"/>
                    <rect x="-7" y="-53" width="14" height="4" fill="#1b1414"/>
                    <rect x="-7" y="-50" width="2" height="13" fill="#1b1414"/>
                    <rect x="4" y="-50" width="3" height="13" fill="#1b1414"/>
                    <rect x="-1" y="-51" width="5" height="2" fill="#1b1414"/>
                    <rect x="-4" y="-46" width="2" height="2" fill="#1b1414"/>
                    <rect x="1" y="-46" width="2" height="2" fill="#1b1414"/>
                    <rect x="-5" y="-43" width="2" height="1" fill="#e58f8f"/>
                    <rect x="3" y="-43" width="2" height="1" fill="#e58f8f"/>
                    <rect x="-2.5" y="-42.5" width="1" height="1" fill="#8a3b3b"/>
                    <rect x="-1.5" y="-41.5" width="3" height="1" fill="#8a3b3b"/>
                    <rect x="1.5" y="-42.5" width="1" height="1" fill="#8a3b3b"/>
                    <rect x="3" y="-44" width="1.5" height="2" fill="#e0b23a"/>
                </g>
                <g class="mm-arm">
                    <g class="mm-flower">
                        <rect class="mm-stem" x="8.5" y="-21" width="2" height="20" fill="#4caf50" stroke="#2e7d32" stroke-width="0.5"/>
                        <rect class="mm-leaf" x="10.5" y="-12" width="5" height="2.5" fill="#5cbf60" stroke="#2e7d32" stroke-width="0.5"/>
                        <g transform="translate(9.5,2) scale(1.6)">
                            <circle class="mm-glow" r="10" fill="none" stroke="#ffc93c" stroke-width="1.5"/>
                            <g class="mm-bloom">
                            ${petals}
                            <rect x="-3.5" y="-3.5" width="7" height="7" fill="#7a4a24" stroke="#4e2c12" stroke-width="0.6"/>
                        </g></g>
                    </g>
                    <rect x="8" y="-36" width="3" height="12" fill="#1f1f2a"/>
                    <rect x="8" y="-24" width="3" height="3" fill="#c68a62"/>
                </g>
            </g>
        </svg>`;
    }

    const el = document.createElement('div');
    el.className = 'mini-me';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = spriteSVG();
    document.body.appendChild(el);

    const flip = el.querySelector('.mm-flip');
    const arm = el.querySelector('.mm-arm');

    const state = { x: 0, y: 0, angle: 0, face: 1, ready: false, start: 0 };
    let raf = 0, stillFrames = 0, tabFocusUntil = 0, mouse = null;

    function scale() { return el.offsetWidth / 80; }
    function headerBottom() {
        const h = document.querySelector('.toolbar-wrap');
        return h ? h.getBoundingClientRect().bottom : 0;
    }
    function visible(r) { return r.height > 0 && r.bottom > headerBottom() && r.top < innerHeight; }

    // Every window title in the open tab, plus the Impact category banners
    function anchors() {
        return Array.from(document.querySelectorAll(
            '.tab-content.active .window > .title-bar, .tab-content.active .cat-banner'
        )).filter(a => a.getBoundingClientRect().height > 0);
    }

    // Where she should stand (feet) and what the sunflower should point at
    function target() {
        const s = scale();
        const w = 80 * s, h = HEADROOM * s;
        const top = headerBottom();

        // With a mouse, she is the cursor: the sunflower's bloom sits on the
        // pointer and she stands just off to the side, keeping clear of the edges
        if (mouse && performance.now() - state.start > 2600) {
            const reach = REACH * s;
            const sideX = mouse.x > innerWidth - 120 ? -1 : 1;
            const sideY = mouse.y > innerHeight - 140 ? -1 : 1;
            const face = -sideX;
            const shx = mouse.x + sideX * reach * 0.6, shy = mouse.y + sideY * reach * 0.8;
            const fx = shx - SHOULDER.x * s * face, fy = shy - SHOULDER.y * s;
            return {
                fx: Math.min(Math.max(fx, w * 0.2), innerWidth - w * 0.2),
                fy: Math.min(Math.max(fy, h + 4), innerHeight - 4),
                px: mouse.x, py: mouse.y, follow: true
            };
        }

        // Phones and small screens: stand in the bottom-right corner, sunflower raised,
        // so she never lands on top of the text
        if (!mouse && innerWidth < 700) {
            return { fx: innerWidth - w * 0.4 - 6, fy: innerHeight - 8, px: innerWidth * 0.45, py: innerHeight * 0.35 };
        }

        // Just after a tab switch: run up under the tab and point at it
        const tab = document.querySelector('.tab-button.active');
        if (tab && performance.now() < tabFocusUntil) {
            const r = tab.getBoundingClientRect();
            return { fx: r.left + r.width / 2 + 24 * s, fy: top + h + 6, px: r.left + r.width / 2, py: r.bottom };
        }

        // On arrival she stands on top of ashley_girgis.exe
        const hero = document.querySelector('.tab-content.active .hero-card');
        const list = anchors();
        let anchor = null;
        if (hero && performance.now() - state.start < 2600) {
            anchor = hero.querySelector('.title-bar');
        } else {
            const focusY = top + (innerHeight - top) * 0.3;
            let best = Infinity;
            for (const a of list) {
                const r = (a.closest('.window') || a).getBoundingClientRect();
                if (!visible(r)) continue;
                const d = Math.abs(Math.max(r.top, top) - focusY) + (r.top < top ? 40 : 0);
                if (d < best) { best = d; anchor = a; }
            }
        }
        if (!anchor) return null;

        const box = (anchor.closest('.window') || anchor).getBoundingClientRect();
        const label = anchor.querySelector('.banner-title') || anchor.querySelector('h1, h2, h3, span') || anchor;
        const lr = label.getBoundingClientRect();
        const gutter = (innerWidth - box.right) > w * 0.75 + 16;
        const isHero = hero && anchor === hero.querySelector('.title-bar');

        let fx, fy;
        if (gutter && !isHero) {
            // Wide screens: run down the margin beside the window
            fx = box.right + w * 0.35;
            fy = box.top + 72 * s;
        } else {
            // Narrow screens and the hero: stand on the window's top edge, or on
            // its title bar when there is no room under the toolbar
            fx = box.right - w * 0.3;
            fy = box.top + 1;
            if (fy - HEADROOM * s < top) fy = anchor.getBoundingClientRect().bottom;
        }
        fx = Math.min(Math.max(fx, w * 0.3 + 4), innerWidth - w * 0.3 - 4);
        fy = Math.min(Math.max(fy, top + HEADROOM * s), innerHeight - 6);

        // Point at the window title, or into the window when its title has scrolled away
        let px = lr.right + 6, py = lr.top + lr.height / 2;
        if (lr.bottom < top || lr.top > innerHeight) {
            px = box.left + box.width * 0.4;
            py = Math.min(Math.max(top + 80, box.top), box.bottom);
        }
        return { fx, fy, px, py };
    }

    function step() {
        raf = 0;
        const t = target();
        if (!t) { el.classList.remove('running'); return; }

        const s = scale();
        const k = reduceMotion ? 1 : t.follow ? 0.22 : 0.14;
        const dx = (t.fx - state.x) * k, dy = (t.fy - state.y) * k;
        state.x += dx;
        state.y += dy;
        const moving = Math.hypot(dx, dy) > 0.6;

        // Face the way she runs; once settled, face what she points at
        if (moving && Math.abs(dx) > 0.5) state.face = dx > 0 ? 1 : -1;
        else if (!moving) state.face = t.px >= state.x ? 1 : -1;

        const sx = state.x + SHOULDER.x * s * state.face;
        const sy = state.y + SHOULDER.y * s;
        const aim = Math.atan2(t.py - sy, (t.px - sx) * state.face) * 180 / Math.PI - 90;
        let da = ((aim - state.angle + 540) % 360) - 180;
        state.angle += reduceMotion ? da : da * 0.2;

        el.style.transform = `translate(${state.x - FEET.x * s}px, ${state.y - FEET.y * s}px)`;
        flip.setAttribute('transform', state.face < 0 ? 'scale(-1,1)' : '');
        arm.setAttribute('transform', `rotate(${state.angle.toFixed(1)} ${SHOULDER.x} ${SHOULDER.y})`);
        el.classList.toggle('running', moving);
        el.classList.toggle('pointing', !moving);

        stillFrames = moving || Math.abs(da) > 0.5 ? 0 : stillFrames + 1;
        if (stillFrames < 8) wake();
    }

    function wake() { if (state.ready && !raf) raf = requestAnimationFrame(step); }

    function appear() {
        if (root.classList.contains('play-intro')) return;
        state.ready = true;
        state.start = performance.now();
        tabFocusUntil = 0;
        el.classList.remove('shown');
        void el.offsetWidth;
        const t = target();
        if (t) {
            state.x = t.fx; state.y = t.fy;
            state.face = t.px >= t.fx ? 1 : -1;
            state.angle = 180;   // sunflower raised overhead as it grows
        }
        el.classList.add('shown');
        stillFrames = 0;
        step();
        // Keep her pointing at the title until the arrival window ends, then let her roam
        setTimeout(wake, 2700);
    }

    // On computers she follows the mouse; on touch screens she guides by scroll
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        addEventListener('mousemove', e => { mouse = { x: e.clientX, y: e.clientY }; wake(); }, { passive: true });
        document.addEventListener('mouseout', e => { if (!e.relatedTarget) { mouse = null; wake(); } });
    }

    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    document.addEventListener('click', e => {
        if (e.target.closest('.tab-button, [data-goto]')) {
            tabFocusUntil = performance.now() + 1100;
            setTimeout(wake, 1150);
        }
        setTimeout(wake, 30);
    });
    if ('ResizeObserver' in window) new ResizeObserver(wake).observe(document.querySelector('main'));

    document.addEventListener('introdone', appear);

    if (document.readyState === 'complete') appear();
    else addEventListener('load', appear);
})();
