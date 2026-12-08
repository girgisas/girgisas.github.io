document.addEventListener('DOMContentLoaded', function() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const tabIds = Array.from(tabContents).map(content => content.id);

    function switchTab(targetTab, updateHash) {
        if (!tabIds.includes(targetTab)) targetTab = 'about';

        tabButtons.forEach(button => {
            const isActive = button.dataset.tab === targetTab;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-current', isActive ? 'page' : 'false');
        });
        tabContents.forEach(content => {
            content.classList.toggle('active', content.id === targetTab);
        });

        if (updateHash) history.replaceState(null, '', '#' + targetTab);
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            switchTab(button.dataset.tab, true);
            window.scrollTo({ top: 0 });
        });
    });

    // Shareable links like girgisas.github.io/#impact
    switchTab(location.hash.replace('#', '') || 'about', false);
    window.addEventListener('load', () => window.scrollTo(0, 0));

    document.getElementById('year').textContent = new Date().getFullYear();

    // Skills inventory: a category opens to its proof
    function setCatOpen(cat, open) {
        const header = cat.querySelector('.cat-header');
        cat.classList.toggle('open', open);
        header.setAttribute('aria-expanded', open);
        header.querySelector('.read-more').firstChild.textContent = open ? 'Close ' : 'Open ';
        cat.querySelector('.cat-body').hidden = !open;
    }

    // Each skill opens the three-bullet story that proves it
    function showStory(cat, chip) {
        cat.querySelectorAll('.skill-chip').forEach(c => {
            c.classList.toggle('active', c === chip);
            c.setAttribute('aria-pressed', c === chip);
        });
        const key = chip ? chip.dataset.story : null;
        cat.querySelectorAll('.proof').forEach(proof => { proof.hidden = proof.dataset.story !== key; });
        cat.querySelector('.proof-empty').hidden = Boolean(chip);
    }

    document.querySelectorAll('.cat').forEach(cat => {
        cat.querySelector('.cat-header').addEventListener('click', () => {
            setCatOpen(cat, !cat.classList.contains('open'));
        });
        cat.querySelectorAll('.skill-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                showStory(cat, chip.classList.contains('active') ? null : chip);
            });
        });
    });

    // Impact: each of the three sections opens and closes
    function setImpactOpen(section, open) {
        const button = section.querySelector('.cat-banner');
        section.classList.toggle('open', open);
        button.setAttribute('aria-expanded', open);
        button.querySelector('.read-more').firstChild.textContent = open ? 'Close ' : 'Open ';
        section.querySelector('.impact-body').hidden = !open;
    }

    document.querySelectorAll('.impact-cat').forEach(section => {
        section.querySelector('.cat-banner').addEventListener('click', () => {
            setImpactOpen(section, !section.classList.contains('open'));
        });
    });

    // Cross-links: jump to another tab, scroll to the item, and flash it
    function flash(el) {
        el.classList.remove('flash');
        void el.offsetWidth;
        el.classList.add('flash');
    }

    document.addEventListener('click', function(e) {
        const link = e.target.closest('[data-goto]');
        if (!link) return;
        e.preventDefault();

        switchTab(link.dataset.goto, true);
        const target = document.getElementById(link.dataset.target);
        if (!target) return;

        if (target.classList.contains('cat')) {
            setCatOpen(target, true);
            if (link.dataset.skill) showStory(target, target.querySelector(`.skill-chip[data-story="${link.dataset.skill}"]`));
        }
        const impactSection = target.closest('.impact-cat');
        if (impactSection) setImpactOpen(impactSection, true);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        flash(target);
    });

    // Image modal
    const imageModal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalClose = document.querySelector('.modal-close');
    const prevButton = document.querySelector('.prev-button');
    const nextButton = document.querySelector('.next-button');

    let currentImageIndex = 0;
    let lastFocused = null;
    const projectImages = [
        {
            src: '1. Supervised Machine Learning - Twitter Surveillance System in Python.png',
            title: 'Twitter Surveillance System',
            description: 'Supervised ML in Python classifying COVID-19 vaccine-hesitant tweets, with daily prediction outputs and model performance tracking.'
        },
        {
            src: '2. Climate Change Dashboard constructed using Python_s matplotlib library.png',
            title: 'Climate Change Dashboard',
            description: 'Python and matplotlib dashboard of global greenhouse gas emissions, regional CO2 trends, and top per-capita emitters.'
        },
        {
            src: '3. SQL Cleansing and SAS Statistical Analysis of COVID-19 Data.png',
            title: 'COVID-19 Data Analysis',
            description: 'SQL cleansing and SAS correlation analysis of COVID-19 deaths and vaccination rates from the Ontario Open Data Catalogue.'
        },
        {
            src: '4. Data Wrangling Synthetic Medical Records in RapidMiner.png',
            title: 'Medical Records Processing',
            description: 'RapidMiner pipeline cleaning and grouping synthetic medical records to make them ready for analysis.'
        }
    ];

    function updateModalContent() {
        const project = projectImages[currentImageIndex];
        modalImage.src = project.src;
        modalImage.alt = project.title;
        modalTitle.textContent = project.title;
        modalDescription.textContent = project.description;
    }

    function openModal(index) {
        lastFocused = document.activeElement;
        currentImageIndex = index;
        updateModalContent();
        imageModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        modalClose.focus();
    }

    function closeModal() {
        imageModal.classList.remove('active');
        document.body.style.overflow = '';
        if (lastFocused) lastFocused.focus();
    }

    function nextImage() {
        currentImageIndex = (currentImageIndex + 1) % projectImages.length;
        updateModalContent();
    }

    function prevImage() {
        currentImageIndex = (currentImageIndex - 1 + projectImages.length) % projectImages.length;
        updateModalContent();
    }

    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', () => openModal(Number(card.dataset.index)));
    });

    modalClose.addEventListener('click', closeModal);
    nextButton.addEventListener('click', nextImage);
    prevButton.addEventListener('click', prevImage);
    imageModal.addEventListener('click', e => { if (e.target === imageModal) closeModal(); });

    document.addEventListener('keydown', function(e) {
        if (!imageModal.classList.contains('active')) return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'ArrowRight') nextImage();
    });

    // Swipe between images on phones
    let touchStartX = 0;
    modalImage.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    modalImage.addEventListener('touchend', e => {
        const distance = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(distance) > 50) distance > 0 ? prevImage() : nextImage();
    });
});
