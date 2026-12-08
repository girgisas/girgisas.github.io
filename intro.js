// Intro: a puzzle cube rolls in while the page "loads" and solves itself, a brick
// sunflower blossoms out of it, the cube bursts into 0s and 1s, and "Knowledge is
// power." shows before the portfolio. Plays once per visit; "replay intro" replays it.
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

    // ── Brick sunflower (ground at the origin) ───────────────────
    function sunflowerSVG() {
        const h = 128;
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
            <svg class="sprout" viewBox="-60 -${h + 52} 120 ${h + 52}" aria-hidden="true" focusable="false">
                <g class="stem">${stem}</g>
                ${leaf(1, h * 0.32)}${leaf(-1, h * 0.55)}
                <g transform="translate(0,${-h})"><g class="head">
                    ${petals}
                    <rect x="-17" y="-17" width="34" height="34" fill="#7a4a24" stroke="#4e2c12" stroke-width="1.5"/>
                    ${studs}
                </g></g>
            </svg>`;
    }

    // ── 0s and 1s that burst out of the cube ─────────────────────
    function burstHTML() {
        let out = '';
        const count = 44;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
            const dist = 90 + ((i * 37) % 110);
            const x = Math.round(Math.cos(angle) * dist * 1.6);
            const y = Math.round(Math.sin(angle) * dist);
            const r = ((i * 53) % 240) - 120;
            const size = 14 + (i % 4) * 5;
            out += `<span style="--x:${x}px;--y:${y}px;--r:${r}deg;--s:${size}px;--d:${(i % 5) * 0.03}s">${i % 2 ? '1' : '0'}</span>`;
        }
        return `<div class="bit-burst" aria-hidden="true">${out}</div>`;
    }

    function build() {
        intro.innerHTML = `
            <div class="window intro-window">
                <div class="title-bar">
                    <span>welcome_to_my_journey.exe</span>
                    <button class="intro-x" type="button" aria-label="Skip intro">x</button>
                </div>
                <div class="intro-stage">
                    <div class="cube-scene">
                        <div class="cube-wrap">
                            ${sunflowerSVG()}
                            ${cubeHTML()}
                            ${burstHTML()}
                        </div>
                        <div class="loader">
                            <div class="loader-bar"><i></i></div>
                            <p class="loader-text">assembling the pieces… <span class="pct">0%</span></p>
                        </div>
                    </div>
                    <p class="intro-quote"><span class="q-spark" aria-hidden="true">✦</span>Knowledge is power.<span class="q-spark" aria-hidden="true">✦</span></p>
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
            intro.querySelector('.loader-text').innerHTML = 'solved <b>✓</b> complete!';
        });
        at(2900, () => intro.classList.add('s2'));   // sunflower blossoms out of the cube
        at(5000, () => intro.classList.add('s3'));   // cube bursts into 0s and 1s
        at(5700, () => intro.classList.add('s4'));   // "Knowledge is power."
        at(7900, finish);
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
