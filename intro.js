// Intro: a puzzle cube rolls in while the page "loads", turns and solves itself
// layer by layer, bursts into 0s and 1s, and "Knowledge is power." shows before the
// portfolio. Plays once per visit.
(function () {
    const intro = document.getElementById('intro');
    if (!intro) return;

    const root = document.documentElement;
    const timers = [];

    // ── Puzzle cube ──────────────────────────────────────────────
    const STICKERS = ['#f5a0c0', '#e8e0f0', '#ffc93c', '#ffffff', '#7fd1b9', '#9b7fd1'];

    function cubeHTML() {
        const faces = STICKERS.map((solved, f) => {
            let cells = '';
            for (let i = 0; i < 9; i++) {
                const scrambled = STICKERS[(f * 7 + i * 5 + (i % 4)) % STICKERS.length];
                // Stickers flip into place one layer (row) at a time
                const delay = Math.floor(i / 3) * 0.55 + (i % 3) * 0.08 + f * 0.015;
                cells += `<i style="--scr:${scrambled};--solve:${solved};--t:${delay.toFixed(3)}s"></i>`;
            }
            return `<div class="face face-${f}">${cells}</div>`;
        }).join('');
        return `<div class="cube-roll"><div class="cube">${faces}</div></div>`;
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
                            ${cubeHTML()}
                            ${burstHTML()}
                        </div>
                        <div class="loader">
                            <div class="loader-bar"><i></i></div>
                            <p class="loader-text"><span class="etl">gathering the data…</span> <span class="pct">0%</span></p>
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
        const stage = intro.querySelector('.etl');
        const start = performance.now();
        (function tick(now) {
            const p = Math.min(100, Math.round((now - start) / 22));
            pct.textContent = p + '%';
            stage.textContent = p < 34 ? 'gathering the data…' : p < 67 ? 'cleaning it up…' : 'loading it in…';
            if (p < 100 && root.classList.contains('play-intro')) requestAnimationFrame(tick);
        })(start);

        intro.classList.add('s1');
        at(2300, () => {
            intro.classList.add('solving');           // cube turns while each layer clicks into place
            intro.querySelector('.loader-text').innerHTML = 'solving…';
        });
        at(4400, () => {
            intro.classList.add('solved');
            intro.querySelector('.loader-text').innerHTML = 'solved <b>✓</b> complete!';
        });
        at(5000, () => intro.classList.add('s2'));   // loading bar fades
        at(5400, () => intro.classList.add('s3'));   // cube bursts into 0s and 1s
        at(6100, () => intro.classList.add('s4'));   // "Knowledge is power."
        at(8300, finish);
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
            document.dispatchEvent(new Event('introdone'));
        }, 550);
    }

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && root.classList.contains('play-intro')) finish();
    });

    if (root.classList.contains('play-intro')) play();
})();
