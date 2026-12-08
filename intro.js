// Intro: a puzzle cube rolls in and solves, brick sunflowers bloom, then cartoon
// Ashley sifts data, gathers firefly insights into a glowing light, and throws it
// onto a dashboard. Plays once per visit; "replay intro" on the About card replays it.
(function () {
    const intro = document.getElementById('intro');
    if (!intro) return;

    const root = document.documentElement;
    const timers = [];

    // ── Puzzle cube ──────────────────────────────────────────────
    const STICKERS = ['#f5a0c0', '#e8e0f0', '#ffc93c', '#ffffff', '#7fd1b9', '#9b7fd1'];

    function cubeHTML() {
        let n = 0;
        const faces = STICKERS.map((solved, f) => {
            let cells = '';
            for (let i = 0; i < 9; i++) {
                const scrambled = STICKERS[(f * 7 + i * 5 + (i % 4)) % STICKERS.length];
                cells += `<i style="--scr:${scrambled};--solve:${solved};--n:${n++}"></i>`;
            }
            return `<div class="face face-${f}">${cells}</div>`;
        }).join('');
        return `<div class="cube-roll"><div class="cube">${faces}</div></div>`;
    }

    // ── Brick sunflowers (drawn at the origin, ground at y = 0) ──
    function flower(x, h, scale, delay) {
        let stem = '';
        for (let y = 0; y < h - 14; y += 14) {
            stem += `<rect x="-6" y="${-y - 14}" width="12" height="14" fill="#4caf50" stroke="#2e7d32" stroke-width="1.5"/>`;
        }
        const leaf = (side, y) => `
            <g transform="translate(${side * 6},${-y}) scale(${side},1)"><g class="leaf">
                <rect x="0" y="-6" width="28" height="11" fill="#5cbf60" stroke="#2e7d32" stroke-width="1.5"/>
                <rect x="5" y="-9" width="7" height="3" fill="#5cbf60" stroke="#2e7d32"/>
                <rect x="17" y="-9" width="7" height="3" fill="#5cbf60" stroke="#2e7d32"/>
            </g></g>`;
        let petals = '';
        for (let i = 0; i < 12; i++) {
            const fill = i % 2 ? '#ffb000' : '#ffc93c';
            petals += `
                <g transform="rotate(${i * 30})"><g class="petal" style="--i:${i}">
                    <rect x="-7" y="-47" width="14" height="30" rx="2" fill="${fill}" stroke="#c98400" stroke-width="1.5"/>
                    <circle cy="-39" r="3.3" fill="#ffd966" stroke="#c98400"/>
                    <circle cy="-26" r="3.3" fill="#ffd966" stroke="#c98400"/>
                </g></g>`;
        }
        let studs = '';
        for (const sx of [-10, 0, 10]) for (const sy of [-10, 0, 10]) {
            studs += `<circle cx="${sx}" cy="${sy}" r="3.6" fill="#8f5a2e" stroke="#4e2c12"/>`;
        }
        return `
            <g transform="translate(${x},405) scale(${scale})"><g class="flower" style="--d:${delay}s">
                <g class="stem">${stem}</g>
                ${leaf(1, h * 0.38)}${leaf(-1, h * 0.58)}
                <g transform="translate(0,${-h})"><g class="head">
                    ${petals}
                    <rect x="-17" y="-17" width="34" height="34" fill="#7a4a24" stroke="#4e2c12" stroke-width="1.5"/>
                    ${studs}
                </g></g>
            </g></g>`;
    }

    function baseplate() {
        let studs = '';
        for (let x = 6; x < 800; x += 20) studs += `<rect x="${x}" y="401" width="9" height="4" fill="#9bd39e" stroke="#4c9a50" stroke-width="1"/>`;
        return `<g class="base"><rect x="0" y="405" width="800" height="14" fill="#9bd39e" stroke="#4c9a50" stroke-width="1.5"/>${studs}</g>`;
    }

    // ── Cartoon Ashley (feet at the origin) ──────────────────────
    const SKIN = '#c98e6b', HAIR = '#1b1520', BLAZER = '#1f1f2b';

    function ashley() {
        let bits = '';
        const glyphs = ['0', '1', '■', '1', '0', '▪', '1'];
        glyphs.forEach((g, i) => {
            bits += `<text class="bit" x="${-18 + i * 6}" y="14" style="--b:${(i * 0.17).toFixed(2)}s">${g}</text>`;
        });
        let pile = '';
        [[-112, -10, '#d6c9e6'], [-100, -10, '#f5a0c0'], [-88, -10, '#e8e0f0'], [-106, -20, '#9b7fd1'], [-94, -20, '#d6c9e6'], [-100, -30, '#fbd3e2']]
            .forEach(([x, y, c]) => { pile += `<rect x="${x}" y="${y}" width="11" height="10" fill="${c}" stroke="#1a1a2e" stroke-width="1.2"/>`; });

        return `
        <g transform="translate(330,405)"><g class="ash-pop">
            <g class="pile">${pile}</g>
            <rect x="-15" y="-56" width="11" height="52" rx="3" fill="#2a2a3c"/>
            <rect x="4" y="-56" width="11" height="52" rx="3" fill="#2a2a3c"/>
            <ellipse cx="-11" cy="-3" rx="10" ry="5" fill="#1a1a2e"/>
            <ellipse cx="11" cy="-3" rx="10" ry="5" fill="#1a1a2e"/>
            <path d="M-22 -132 L22 -132 L28 -52 L-28 -52 Z" fill="#e0314b"/>
            <path d="M-26 -134 L-9 -134 L-4 -100 L-12 -52 L-31 -52 Z" fill="${BLAZER}"/>
            <path d="M26 -134 L9 -134 L4 -100 L12 -52 L31 -52 Z" fill="${BLAZER}"/>
            <rect x="-6" y="-150" width="12" height="16" fill="#b97c5a"/>
            <rect x="-9" y="-139" width="18" height="9" rx="3" fill="#c9243d"/>
            <path d="M-7 -131 L0 -112 L7 -131" fill="none" stroke="#d4a017" stroke-width="1"/>
            <circle cx="0" cy="-109" r="3.6" fill="#ffc93c" stroke="#b8860b" stroke-width="1"/>
            <circle cx="0" cy="-109" r="1.3" fill="#7a4a24"/>
            <path d="M-33 -186 Q-46 -150 -41 -110 Q-32 -104 -24 -116 L-22 -152 Z" fill="${HAIR}"/>
            <path d="M33 -186 Q47 -150 43 -108 Q34 -102 25 -116 L22 -152 Z" fill="${HAIR}"/>

            <!-- left arm holding the sieve -->
            <line x1="-24" y1="-124" x2="-44" y2="-86" stroke="${BLAZER}" stroke-width="13" stroke-linecap="round"/>
            <g transform="translate(-74,-76)">
                <g class="sieve">
                    <path d="M-30 0 Q0 26 30 0" fill="#e8e0f0" stroke="#8b6b4a" stroke-width="2"/>
                    <path d="M-20 7 L20 7 M-14 13 L14 13 M-10 2 L-6 17 M0 2 L0 19 M10 2 L6 17" stroke="#8b6b4a" stroke-width="0.8" opacity="0.6"/>
                    <rect x="-14" y="-6" width="8" height="6" fill="#d6c9e6" stroke="#1a1a2e" stroke-width="0.8"/>
                    <rect x="-3" y="-8" width="8" height="7" fill="#f5a0c0" stroke="#1a1a2e" stroke-width="0.8"/>
                    <rect x="7" y="-5" width="7" height="5" fill="#9b7fd1" stroke="#1a1a2e" stroke-width="0.8"/>
                    <ellipse cx="0" cy="0" rx="30" ry="8" fill="none" stroke="#8b6b4a" stroke-width="4"/>
                </g>
                <g class="bits">${bits}</g>
            </g>
            <circle cx="-46" cy="-80" r="6.5" fill="${SKIN}"/>

            <!-- head -->
            <circle cx="0" cy="-178" r="33" fill="${SKIN}"/>
            <circle cx="31" cy="-172" r="5" fill="${SKIN}"/>
            <circle cx="32" cy="-164" r="3.2" fill="#e6b422" stroke="#a87b0f" stroke-width="0.8"/>
            <path d="M-35 -168 Q-40 -212 -2 -213 Q38 -213 35 -170 Q30 -196 4 -199 Q-2 -192 -8 -198 Q-26 -196 -35 -168 Z" fill="${HAIR}"/>
            <path d="M-17 -185 Q-11 -189 -5 -185 M5 -185 Q11 -189 17 -185" fill="none" stroke="${HAIR}" stroke-width="2" stroke-linecap="round"/>
            <g transform="translate(0,-175)"><g class="blink">
                <ellipse cx="-11" cy="0" rx="3.3" ry="4.3" fill="#1a1a2e"/>
                <ellipse cx="11" cy="0" rx="3.3" ry="4.3" fill="#1a1a2e"/>
                <circle cx="-10" cy="-1.6" r="1.1" fill="#fff"/>
                <circle cx="12" cy="-1.6" r="1.1" fill="#fff"/>
            </g></g>
            <path d="M-1 -172 Q1.5 -168 -1.5 -166.5" fill="none" stroke="#a36b4c" stroke-width="1.2" stroke-linecap="round"/>
            <ellipse cx="-20" cy="-165" rx="5" ry="3" fill="#f08aa8" opacity="0.6"/>
            <ellipse cx="20" cy="-165" rx="5" ry="3" fill="#f08aa8" opacity="0.6"/>
            <path d="M-10 -162 Q0 -150 10 -162 Z" fill="#fff" stroke="#8a3344" stroke-width="1.6" stroke-linejoin="round"/>

            <!-- right arm: raises to gather the light, then throws -->
            <g transform="translate(24,-126)"><g class="arm-r">
                <line x1="0" y1="0" x2="4" y2="48" stroke="${BLAZER}" stroke-width="13" stroke-linecap="round"/>
                <circle cx="5" cy="55" r="6.5" fill="${SKIN}"/>
            </g></g>
        </g></g>`;
    }

    // Fireflies rise out of the sieve and drift into the light at Ashley's hand
    function fireflies() {
        const ORB = [379, 214];
        let out = '';
        for (let i = 0; i < 8; i++) {
            const sx = 256 + (i % 4) * 11 - 16, sy = 324 - (i % 3) * 4;
            const dx = ORB[0] - sx, dy = ORB[1] - sy;
            const ax = Math.round(dx * 0.15 + (i % 2 ? -24 : 18)), ay = Math.round(dy * 0.35);
            const bx = Math.round(dx * 0.6 + (i % 3 - 1) * 26), by = Math.round(dy * 0.75 - (i % 2) * 18);
            out += `
                <g transform="translate(${sx},${sy})"><g class="fly" style="--ax:${ax}px;--ay:${ay}px;--bx:${bx}px;--by:${by}px;--dx:${dx}px;--dy:${dy}px;--f:${(0.6 + i * 0.17).toFixed(2)}s">
                    <circle r="8" fill="url(#flyGlow)"/><circle r="2.3" fill="#fffbd0"/>
                </g></g>`;
        }
        return out;
    }

    function dashboard() {
        const heights = [34, 56, 44, 72, 90];
        const fills = ['#d6c9e6', '#f5a0c0', '#9b7fd1', '#f5a0c0', '#ffc93c'];
        let bars = '';
        heights.forEach((h, i) => {
            bars += `<g transform="translate(${16 + i * 28},160)"><rect class="bar" style="--i:${i};--c:${fills[i]}" x="0" y="${-h}" width="20" height="${h}" stroke="#1a1a2e" stroke-width="1.5"/></g>`;
        });
        return `
        <g transform="translate(478,170)"><g class="dash">
            <rect class="dash-glow" x="-10" y="-10" width="244" height="198" rx="8" fill="#ffc93c"/>
            <rect x="5" y="5" width="224" height="178" fill="#1a1a2e" opacity="0.25"/>
            <rect width="224" height="178" fill="#fff" stroke="#1a1a2e" stroke-width="3"/>
            <rect x="1.5" y="1.5" width="221" height="20" fill="#e4e4e4"/>
            <line x1="0" y1="22" x2="224" y2="22" stroke="#1a1a2e" stroke-width="2"/>
            <text x="9" y="15.5" class="dash-title">insights.dash</text>
            <text x="180" y="15.5" class="dash-title">_ □ x</text>
            <rect x="14" y="32" width="58" height="22" fill="#e8e0f0" stroke="#1a1a2e" stroke-width="1.2"/>
            <rect x="80" y="32" width="58" height="22" fill="#fbd3e2" stroke="#1a1a2e" stroke-width="1.2"/>
            <rect x="20" y="40" width="30" height="5" fill="#9b7fd1"/>
            <rect x="86" y="40" width="38" height="5" fill="#f5a0c0"/>
            <line x1="12" y1="160" x2="152" y2="160" stroke="#1a1a2e" stroke-width="1.5"/>
            ${bars}
            <polyline class="trend" points="26,122 54,100 82,112 110,84 138,64" fill="none" stroke="#b03a6a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="188" cy="110" r="22" fill="none" stroke="#e8e0f0" stroke-width="10"/>
            <circle class="donut" cx="188" cy="110" r="22" fill="none" stroke="#f5a0c0" stroke-width="10" transform="rotate(-90 188 110)"/>
            <text x="172" y="44" class="dash-spark">✦</text>
        </g></g>`;
    }

    function build() {
        intro.innerHTML = `
            <div class="window intro-window">
                <div class="title-bar">
                    <span>welcome_to_my_journey.exe</span>
                    <button class="intro-x" type="button" aria-label="Skip intro">x</button>
                </div>
                <div class="intro-stage">
                    <svg class="intro-svg" viewBox="0 0 800 450" aria-hidden="true" focusable="false">
                        <defs>
                            <radialGradient id="flyGlow">
                                <stop offset="0" stop-color="#fffbd0" stop-opacity="1"/>
                                <stop offset="0.4" stop-color="#ffe680" stop-opacity="0.8"/>
                                <stop offset="1" stop-color="#ffc93c" stop-opacity="0"/>
                            </radialGradient>
                            <radialGradient id="orbGlow">
                                <stop offset="0" stop-color="#ffffff"/>
                                <stop offset="0.3" stop-color="#fff3a0"/>
                                <stop offset="0.6" stop-color="#ffc93c" stop-opacity="0.55"/>
                                <stop offset="1" stop-color="#ffc93c" stop-opacity="0"/>
                            </radialGradient>
                        </defs>
                        ${baseplate()}
                        ${flower(62, 168, 1, 0)}
                        ${flower(140, 118, 0.85, 0.25)}
                        ${flower(208, 184, 1, 0.45)}
                        ${flower(752, 140, 0.9, 0.65)}
                        ${dashboard()}
                        ${ashley()}
                        ${fireflies()}
                        <g transform="translate(379,214)"><g class="orb-fly"><g class="orb">
                            <circle r="30" fill="url(#orbGlow)"/><circle r="9" fill="#fffbe6"/>
                        </g></g></g>
                        <g transform="translate(568,280)"><circle class="burst" r="34" fill="none" stroke="#ffc93c" stroke-width="5"/></g>
                    </svg>
                    <div class="cube-scene">
                        ${cubeHTML()}
                        <div class="loader">
                            <div class="loader-bar"><i></i></div>
                            <p class="loader-text">assembling the pieces… <span class="pct">0%</span></p>
                        </div>
                    </div>
                    <p class="intro-bubble">Allow me to walk you through my journey in health informatics.</p>
                </div>
                <div class="intro-foot">
                    <button class="intro-skip" type="button">Skip intro ›</button>
                </div>
            </div>`;
        intro.querySelector('.intro-x').addEventListener('click', finish);
        intro.querySelector('.intro-skip').addEventListener('click', finish);
    }

    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

    function play() {
        timers.forEach(clearTimeout);
        timers.length = 0;
        intro.className = 'intro';
        build();
        root.classList.add('play-intro');
        intro.querySelector('.intro-skip').focus({ preventScroll: true });

        // Loading percentage counts up while the cube rolls in
        const pct = intro.querySelector('.pct');
        const start = performance.now();
        (function tick(now) {
            const p = Math.min(100, Math.round((now - start) / 22));
            pct.textContent = p + '%';
            if (p < 100 && root.classList.contains('play-intro')) requestAnimationFrame(tick);
        })(start);

        intro.classList.add('s1');
        at(2300, () => {
            intro.classList.add('solved');
            intro.querySelector('.loader-text').innerHTML = 'solved <b>✓</b> done!';
        });
        at(3100, () => intro.classList.add('s2'));   // sunflowers bloom
        at(5300, () => intro.classList.add('s3'));   // Ashley sifts data, fireflies gather
        at(8600, () => intro.classList.add('s4'));   // throw the light onto the dashboard
        at(10300, () => intro.classList.add('s5'));  // "Allow me to walk you through..."
        at(14300, finish);
    }

    function finish() {
        if (!root.classList.contains('play-intro') || intro.classList.contains('out')) return;
        timers.forEach(clearTimeout);
        try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
        intro.classList.add('out');
        setTimeout(() => {
            root.classList.remove('play-intro');
            intro.className = 'intro';
            intro.innerHTML = '';
            window.scrollTo(0, 0);
        }, 550);
    }

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && root.classList.contains('play-intro')) finish();
    });

    document.querySelectorAll('.replay-intro').forEach(btn => btn.addEventListener('click', play));

    if (root.classList.contains('play-intro')) play();
})();
