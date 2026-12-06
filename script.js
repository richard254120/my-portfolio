/**
 * Richard Oguda - Portfolio JS
 * Tabbed Workspace, Interactive Terminal, Canvas & Form Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // 0. THEME SWITCHER (LIGHT / DARK MODE)
    // -------------------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const themeLabel = document.getElementById('theme-label');

    function applyTheme(theme) {
        const isLight = theme === 'light';
        document.body.classList.toggle('light-theme', isLight);
        if (themeToggleBtn) {
            themeToggleBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
        }
        if (themeIcon) {
            themeIcon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        }
        if (themeLabel) {
            themeLabel.textContent = isLight ? 'DARK' : 'LIGHT';
        }
    }

    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    applyTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const nextTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
            localStorage.setItem('portfolio-theme', nextTheme);
            applyTheme(nextTheme);
        });
    }

    // -------------------------------------------------------------
    // 1. TABBED NAVIGATION & HASH ROUTING
    // -------------------------------------------------------------
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabTriggers = document.querySelectorAll('.tab-trigger');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const navToggle = document.querySelector('.mobile-nav-toggle');
    const nav = document.querySelector('.hud-nav');
    const progressBars = document.querySelectorAll('.progress-bar');

    function animateSkillBars() {
        progressBars.forEach(bar => {
            const level = bar.getAttribute('data-level');
            if (level) {
                requestAnimationFrame(() => {
                    bar.style.width = level;
                });
            }
        });
    }

    function switchTab(tabId, updateHash = true) {
        const targetPanel = document.getElementById(`tab-${tabId}`);
        if (!targetPanel) return;

        tabPanels.forEach(panel => {
            panel.classList.toggle('active', panel === targetPanel);
        });

        tabButtons.forEach(btn => {
            const isMatch = btn.getAttribute('data-tab') === tabId;
            btn.classList.toggle('active', isMatch);
            btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });

        if (updateHash && window.location.hash !== `#${tabId}`) {
            history.replaceState(null, '', `#${tabId}`);
        }

        // Close mobile menu if open
        nav.classList.remove('active');
        navToggle.classList.remove('open');

        // Tab-specific hooks
        if (tabId === 'skills') {
            animateSkillBars();
        } else if (tabId === 'terminal') {
            const termInputEl = document.getElementById('terminal-input');
            if (termInputEl) {
                setTimeout(() => termInputEl.focus(), 100);
            }
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            const tabId = trigger.getAttribute('data-tab');
            if (tabId) {
                e.preventDefault();
                switchTab(tabId);
            }
        });
    });

    // Load initial tab from URL hash if present
    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && document.getElementById(`tab-${initialHash}`)) {
        switchTab(initialHash, false);
    }

    window.addEventListener('hashchange', () => {
        const hashTab = window.location.hash.replace('#', '');
        if (hashTab && document.getElementById(`tab-${hashTab}`)) {
            switchTab(hashTab, false);
        }
    });

    // Mobile nav toggle
    navToggle.addEventListener('click', () => {
        nav.classList.toggle('active');
        navToggle.classList.toggle('open');
    });

    // -------------------------------------------------------------
    // 2. INNER FILTER SUB-TABS (SKILLS & PROJECTS)
    // -------------------------------------------------------------
    const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
    const skillGroups = document.querySelectorAll('[data-skill-group]');

    skillFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-skill-filter');
            skillFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            skillGroups.forEach(group => {
                const groupKey = group.getAttribute('data-skill-group');
                if (filter === 'all' || groupKey === filter) {
                    group.classList.remove('hidden-card');
                } else {
                    group.classList.add('hidden-card');
                }
            });
        });
    });

    const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
    const projectCards = document.querySelectorAll('[data-project-category]');

    projectFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-project-filter');
            projectFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            projectCards.forEach(card => {
                const categories = (card.getAttribute('data-project-category') || '').split(' ');
                if (filter === 'all' || categories.includes(filter)) {
                    card.classList.remove('hidden-card');
                } else {
                    card.classList.add('hidden-card');
                }
            });
        });
    });

    // Event Category Filter & Lightbox
    const eventFilterBtns = document.querySelectorAll('[data-event-filter]');
    const eventCards = Array.from(document.querySelectorAll('[data-event-category]'));

    eventFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-event-filter');
            eventFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            eventCards.forEach(card => {
                const category = card.getAttribute('data-event-category');
                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden-card');
                } else {
                    card.classList.add('hidden-card');
                }
            });
        });
    });

    const lightbox = document.getElementById('event-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxBadge = document.getElementById('lightbox-badge');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    let currentLightboxIndex = 0;

    function getVisibleEventCards() {
        return eventCards.filter(card => !card.classList.contains('hidden-card'));
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('open');
        if (lightboxVideo) {
            lightboxVideo.pause();
            lightboxVideo.removeAttribute('src');
            lightboxVideo.load();
            lightboxVideo.style.display = 'none';
        }
    }

    function showLightboxCard(index) {
        const visibleCards = getVisibleEventCards();
        if (!visibleCards.length) return;
        currentLightboxIndex = (index + visibleCards.length) % visibleCards.length;
        const card = visibleCards[currentLightboxIndex];
        const img = card.querySelector('img');
        const video = card.querySelector('video');
        const badge = card.querySelector('.event-badge');
        const title = card.querySelector('h3');
        const desc = card.querySelector('p');

        if (video && lightboxVideo) {
            lightboxImg.style.display = 'none';
            lightboxImg.src = '';
            lightboxVideo.style.display = 'block';
            lightboxVideo.src = video.currentSrc || video.getAttribute('src') || '';
            lightboxVideo.play().catch(() => {});
        } else {
            if (lightboxVideo) {
                lightboxVideo.pause();
                lightboxVideo.removeAttribute('src');
                lightboxVideo.load();
                lightboxVideo.style.display = 'none';
            }
            lightboxImg.style.display = 'block';
            lightboxImg.src = img ? img.src : '';
            lightboxImg.alt = img ? img.alt : '';
        }

        lightboxBadge.textContent = badge ? badge.textContent : '';
        lightboxBadge.className = badge ? badge.className : 'event-badge';
        lightboxTitle.textContent = title ? title.textContent : '';
        lightboxDesc.textContent = desc ? desc.textContent : '';
        lightbox.classList.add('open');
    }

    eventCards.forEach(card => {
        card.addEventListener('click', () => {
            const visibleCards = getVisibleEventCards();
            const idx = visibleCards.indexOf(card);
            showLightboxCard(idx >= 0 ? idx : 0);
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => showLightboxCard(currentLightboxIndex - 1));
    }
    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => showLightboxCard(currentLightboxIndex + 1));
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showLightboxCard(currentLightboxIndex - 1);
        if (e.key === 'ArrowRight') showLightboxCard(currentLightboxIndex + 1);
    });

    // -------------------------------------------------------------
    // 3. DYNAMIC INFORMATION LOGS
    // -------------------------------------------------------------
    const uptimeElement = document.getElementById('uptime-counter');
    const startTime = Date.now();

    function updateUptime() {
        const diff = Date.now() - startTime;
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        const pad = (num) => String(num).padStart(2, '0');
        uptimeElement.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    setInterval(updateUptime, 1000);

    const ipElement = document.getElementById('user-ip');
    fetch('https://api.ipify.org?format=json')
        .then(response => response.json())
        .then(data => {
            if (data.ip) ipElement.textContent = data.ip;
        })
        .catch(() => {
            ipElement.textContent = '198.162.2.148';
        });

    // -------------------------------------------------------------
    // 4. CANVAS INTERACTIVE GRID (CONSTELLATION NET)
    // -------------------------------------------------------------
    const canvas = document.getElementById('cyber-canvas');
    const ctx = canvas.getContext('2d');

    const particles = [];
    const maxParticles = 80;
    const mouse = { x: null, y: null, radius: 150 };

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 1.5 + 1;
            this.color = Math.random() > 0.5 ? '#00e5ff' : '#7b2cbf';
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x -= dx * force * 0.02;
                    this.y -= dy * force * 0.02;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    const alpha = (100 - dist) / 100 * 0.15;
                    const isLight = document.body.classList.contains('light-theme');
                    ctx.strokeStyle = isLight
                        ? `rgba(2, 132, 199, ${alpha})`
                        : `rgba(0, 229, 255, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        connectParticles();
        requestAnimationFrame(animate);
    }
    animate();

    // -------------------------------------------------------------
    // 5. TYPEWRITER HEADING ANIMATION
    // -------------------------------------------------------------
    const typewriterElement = document.getElementById('typewriter-text');
    const professions = [
        'Computer Security & Forensics Student',
        'Co-Founder & COO // Axxspace',
        'Full-Stack Web Developer (PHP, React, Node.js)',
        'Aspiring Ethical Hacker & Blockchain Security'
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 80;

    function typeWriter() {
        const currentWord = professions[wordIndex];

        if (isDeleting) {
            typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40;
        } else {
            typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 80;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typeSpeed = 2000;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % professions.length;
            typeSpeed = 500;
        }

        setTimeout(typeWriter, typeSpeed);
    }
    typeWriter();

    // -------------------------------------------------------------
    // 6. INTERACTIVE CLI SIMULATED TERMINAL
    // -------------------------------------------------------------
    const termInput = document.getElementById('terminal-input');
    const termOutput = document.getElementById('terminal-output');

    const cmdHistory = [];
    let historyIndex = -1;

    function printTermLine(text, cssClass = '') {
        const line = document.createElement('div');
        line.className = `terminal-line ${cssClass}`;
        line.innerHTML = text;
        termOutput.appendChild(line);
        termOutput.scrollTop = termOutput.scrollHeight;
    }

    termInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const inputVal = termInput.value.trim();
            if (inputVal !== '') {
                cmdHistory.push(inputVal);
                historyIndex = cmdHistory.length;
                printTermLine(`guest@oguda-node:~$ ${inputVal}`, 'text-secondary');
                processCommand(inputVal);
                termInput.value = '';
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                termInput.value = cmdHistory[historyIndex];
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex < cmdHistory.length - 1) {
                historyIndex++;
                termInput.value = cmdHistory[historyIndex];
            } else {
                historyIndex = cmdHistory.length;
                termInput.value = '';
            }
        }
    });

    function processCommand(cmdText) {
        const mainCmd = cmdText.toLowerCase().split(' ')[0];

        switch (mainCmd) {
            case 'help':
                printTermLine('---------------------------------------------------------');
                printTermLine('AVAILABLE COMMANDS:', 'text-accent');
                printTermLine('  whoami      - Display identity, contact & role');
                printTermLine('  summary     - Show professional summary & education');
                printTermLine('  education   - View full academic record (KCPE, KCSE, University)');
                printTermLine('  leadership  - View leadership history & community roles');
                printTermLine('  axxspace    - Leadership & COO role at Axxspace');
                printTermLine('  certs       - View Cisco certifications');
                printTermLine('  skills      - Load technical skills & tools matrix');
                printTermLine('  projects    - List featured security & web projects');
                printTermLine('  forensics   - Initiate raw drive partition analysis');
                printTermLine('  blockchain  - Start Solidity audit on node block');
                printTermLine('  decrypt     - Attempt cryptographic key decryption');
                printTermLine('  clear       - Wipe scrollback display buffer');
                printTermLine('---------------------------------------------------------');
                break;

            case 'whoami':
            case 'about':
                printTermLine('[+] IDENTIFICATION DATA:', 'text-accent');
                printTermLine('    NAME: Richard Oguda');
                printTermLine('    TITLE: Computer Security Student | Web Developer | Aspiring Ethical Hacker');
                printTermLine('    LOCATION: Migori, Kenya');
                printTermLine('    EMAIL: ogudarichard254@gmail.com');
                printTermLine('    PHONE: +254 796 740 883');
                printTermLine('    PORTFOLIO: portfolio-self-six-lif9k7xurv.vercel.app');
                break;

            case 'summary':
                printTermLine('[+] PROFESSIONAL SUMMARY:', 'text-accent');
                printTermLine('    B.Sc. Computer Security & Forensics @ Meru University of Science and Technology');
                printTermLine('    Co-Founder & COO @ Axxspace, building secure, responsive web applications.');
                printTermLine('    Focus: Ethical hacking, network defence, and blockchain security.');
                break;

            case 'edu':
            case 'education':
            case 'academics':
                printTermLine('[+] ACADEMIC RECORD:', 'text-accent');
                printTermLine('    [UNI]  B.Sc. Computer Security & Forensics — MUST (2023 – Present)');
                printTermLine('    [KCSE] Tonga Boys High School, Homabay County — B+ (68 Points), 2023');
                printTermLine('    [KCPE] Rabwao Primary School — 320 Marks, 2019');
                break;

            case 'leadership':
                printTermLine('[+] LEADERSHIP HISTORY:', 'text-success');
                printTermLine('    - Overall Muhuru Bay Students Speaker (Elected — Inter-school Debates)');
                printTermLine('    - School Speaker & Class Representative — Rabwao Primary School');
                printTermLine('    - Active Blockchain Community Member — Meru University of Science and Technology');
                break;

            case 'axxspace':
                printTermLine('[+] LEADERSHIP & EXPERIENCE:', 'text-accent');
                printTermLine('    ROLE: Co-Founder and Chief Operating Officer (COO) | Axxspace');
                printTermLine('    SCOPE: Co-founded Axxspace and lead operations while building digital products.');
                break;

            case 'certs':
                printTermLine('[+] VERIFIED CERTIFICATIONS:', 'text-success');
                printTermLine('    - Ethical Hacker Certificate | Cisco');
                printTermLine('    - Data Analyst Certificate   | Cisco');
                break;

            case 'skills':
                printTermLine('[+] TECHNICAL SKILLS MATRIX:', 'text-accent');
                printTermLine('    <span class="text-success">[WEB]</span>   HTML, CSS, JavaScript, PHP, React, Node.js');
                printTermLine('    <span class="text-accent">[CYBER]</span> Network security fundamentals, Pentesting basics, Kali Linux');
                printTermLine('    <span class="text-purple">[TOOLS]</span> Burp Suite, Wireshark | DB: MySQL, MongoDB');
                printTermLine('    <span class="text-secondary">[OS/DEV]</span> Kali Linux, Ubuntu, Windows | Git, GitHub, VS Code');
                break;

            case 'projects':
                printTermLine('[+] FEATURED PROJECTS:', 'text-accent');
                printTermLine('    1. TeleMedicSecure System - Security-first telemedicine platform (telemedicsecure.vercel.app)');
                printTermLine('    2. Secure Login System (PHP, MySQL) - Password hashing & secure session management');
                printTermLine('    3. Network Scanner Tool (Python) - Local network scanning & active host detection');
                printTermLine('    4. Personal Portfolio Website (HTML, CSS, JS) - Live: portfolio-self-six-lif9k7xurv.vercel.app');
                printTermLine('    5. BlockAudit Scan | Decentralized Vault | EtherTrace Forensics | Secured Admin Hub');
                break;

            case 'forensics':
                runForensicsSimulation();
                break;

            case 'blockchain':
                runBlockchainSimulation();
                break;

            case 'decrypt':
                runDecryptSimulation();
                break;

            case 'clear':
                termOutput.innerHTML = '';
                break;

            default:
                printTermLine(`[-] Error: Command '${mainCmd}' not recognized. Type 'help' for options.`, 'text-danger');
        }
    }

    function runForensicsSimulation() {
        printTermLine('[*] Accessing partition /dev/sdb1 (Raw Flash Dump)...');
        const steps = [
            { t: '[+] Ingestion successful. Scanning file allocation tables...', c: '' },
            { t: '[+] Recovering index tables: FAT32 detected.', c: '' },
            { t: '[*] Searching magic headers: [FF D8 FF E0] (JPEG Data Group)...', c: 'text-secondary' },
            { t: '[!] Carved object block 0x2A4F: <span class="text-success">IMG_082.jpg</span>', c: '' },
            { t: '[+] Computing checksum hash: MD5(IMG_082.jpg) = <span class="text-purple">d8e9f28a3b5c17...</span>', c: '' },
            { t: '[+] Analysis report: CARVING COMPLETED. 1 file parsed. 0 anomalies detected.', c: 'text-success' }
        ];

        steps.forEach((step, index) => {
            setTimeout(() => {
                printTermLine(step.t, step.c);
            }, (index + 1) * 600);
        });
    }

    function runBlockchainSimulation() {
        printTermLine('[*] Intercepting transaction ledger block #983210...');
        const steps = [
            { t: '[+] Pulling transaction smart contract bytecode...', c: '' },
            { t: '[+] Decompiling target: ERC20TokenPaymentRouter.sol...', c: '' },
            { t: '[*] Scanning state modification routines...', c: 'text-secondary' },
            { t: '[!] Threat level evaluation: Static scanner active...', c: '' },
            { t: '[*] Testing protection pattern: Reentrancy guard checks -> PASSED', c: 'text-success' },
            { t: '[*] Testing boundary bounds: SafeMath checks -> PASSED', c: 'text-success' },
            { t: '[+] SECURITY REVIEW STATUS: CONTRACT AUDIT SECURE.', c: 'text-accent' }
        ];

        steps.forEach((step, index) => {
            setTimeout(() => {
                printTermLine(step.t, step.c);
            }, (index + 1) * 600);
        });
    }

    function runDecryptSimulation() {
        printTermLine('[*] Intercepting raw ciphertext channel...');
        printTermLine('[!] CIPHERTEXT: <span class="text-danger">V2ViMyAmIEN5YmVyU2VjdXJpdHk=</span>');

        const steps = [
            { t: '[+] Initializing dictionary lookup...', c: '' },
            { t: '[*] Analyzing entropy... base64 encoding detected.', c: 'text-secondary' },
            { t: '[+] Triggering decryption array standard algorithms...', c: '' },
            { t: '[=] DECRYPTED PAYLOAD: <span class="text-success">"Web3 & CyberSecurity"</span>', c: 'text-accent' },
            { t: '[+] Verification handshake verified.', c: 'text-success' }
        ];

        steps.forEach((step, index) => {
            setTimeout(() => {
                printTermLine(step.t, step.c);
            }, (index + 1) * 600);
        });
    }

    // -------------------------------------------------------------
    // 7. CRYPTO HANDSHAKE & SEND FORM LOGIC
    // -------------------------------------------------------------
    const submitBtn = document.getElementById('btn-submit-dispatch');
    const cryptoPanel = document.getElementById('crypto-panel');
    const encOverlay = document.getElementById('encryption-overlay');
    const encProgressBar = document.getElementById('enc-progress-bar');
    const encStatus = document.getElementById('enc-status-text');
    const encOutput = document.getElementById('enc-output');
    const contactForm = document.getElementById('secure-contact-form');

    let humanVerified = false;

    const fields = [
        { id: 'form-name', errorId: 'name-error' },
        { id: 'form-email', errorId: 'email-error', validator: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) },
        { id: 'form-subject', errorId: 'subject-error' },
        { id: 'form-message', errorId: 'message-error' }
    ];

    function validateFields() {
        let valid = true;
        fields.forEach(field => {
            const input = document.getElementById(field.id);
            const error = document.getElementById(field.errorId);

            let fieldValid = true;
            if (!input.value.trim()) {
                fieldValid = false;
            } else if (field.validator && !field.validator(input.value.trim())) {
                fieldValid = false;
            }

            if (!fieldValid) {
                error.style.display = 'block';
                input.style.borderColor = 'var(--accent-pink)';
                valid = false;
            } else {
                error.style.display = 'none';
                input.style.borderColor = 'var(--border-color)';
            }
        });
        return valid;
    }

    function handleVerifyClick() {
        if (!validateFields()) {
            return;
        }

        const verifyBtn = document.getElementById('btn-verify-crypto');
        verifyBtn.disabled = true;
        verifyBtn.innerHTML = '<i class="fa-solid fa-gear fa-spin"></i> GENERATING HANDSHAKE...';

        const logLines = [
            'GENERATE_RSA_KEY_PAIRS...',
            'RSA PUBLIC KEY: 0x8FA39...B249E',
            'ESTABLISHING ECDH SECURE LINK...',
            'HANDSHAKE SYN-ACK SENT...',
            'SHA-256 CHECK: F32B45A89E...',
            'INTEGRITY CHECK COMPLETED.'
        ];

        let index = 0;
        const logInterval = setInterval(() => {
            if (index < logLines.length) {
                const p = document.createElement('div');
                p.style.marginBottom = '4px';
                p.textContent = `[+] ${logLines[index]}`;
                cryptoPanel.querySelector('.verification-body').appendChild(p);
                index++;
            } else {
                clearInterval(logInterval);
                humanVerified = true;

                cryptoPanel.style.borderColor = 'var(--accent-green)';
                cryptoPanel.style.background = 'rgba(0, 245, 118, 0.05)';
                cryptoPanel.querySelector('.verification-body').innerHTML = `
                    <div style="color: var(--accent-green); font-weight: 700; margin-bottom: 8px;">
                        <i class="fa-solid fa-circle-check"></i> TRANSMISSION PACKET SEALED
                    </div>
                    <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-secondary)">
                        KEY HASH: 0xFD8E${Math.random().toString(16).substring(2, 10).toUpperCase()}
                    </span>
                `;

                submitBtn.disabled = false;
                submitBtn.classList.remove('disabled');
            }
        }, 350);
    }

    const initialVerifyBtn = document.getElementById('btn-verify-crypto');
    if (initialVerifyBtn) {
        initialVerifyBtn.addEventListener('click', handleVerifyClick);
    }

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!humanVerified || !validateFields()) {
            return;
        }

        encOverlay.style.display = 'flex';
        encProgressBar.style.width = '0%';
        encOutput.innerHTML = '';
        encStatus.textContent = 'INITIALIZING AES-256 GCM...';
        encStatus.style.color = 'var(--text-secondary)';

        const encProgressLines = [
            'LOAD_CIPHER: AES-256-GCM',
            'SERIALIZING DATA OBJECTS...',
            'ENCRYPTING FIELD: SENDER_NAME',
            'ENCRYPTING FIELD: SENDER_EMAIL',
            'ENCRYPTING FIELD: DISPATCH_SUBJECT',
            'ENCRYPTING FIELD: PAYLOAD_MESSAGE',
            'GENERATING AUTHENTICATION TAG...',
            'PREPARING NETWORK ROUTE...',
            'TRANSMITTING PAYLOAD PACKET (TCP/IP)...',
            'PACKET BROADCAST SUCCESSFUL.'
        ];

        let progress = 0;
        let lineIndex = 0;

        const progressInterval = setInterval(() => {
            progress += 10;
            encProgressBar.style.width = `${progress}%`;

            if (lineIndex < encProgressLines.length) {
                const line = document.createElement('div');
                line.textContent = `>>> ${encProgressLines[lineIndex]}`;
                encOutput.appendChild(line);
                encOutput.scrollTop = encOutput.scrollHeight;
                lineIndex++;
            }

            if (progress >= 100) {
                clearInterval(progressInterval);
                encStatus.textContent = 'TRANSMISSION COMPLETED!';
                encStatus.style.color = 'var(--accent-green)';

                setTimeout(() => {
                    encOverlay.style.display = 'none';
                    contactForm.reset();

                    humanVerified = false;
                    submitBtn.disabled = true;
                    submitBtn.classList.add('disabled');

                    cryptoPanel.style.borderColor = 'rgba(0, 245, 118, 0.3)';
                    cryptoPanel.style.background = 'rgba(0, 245, 118, 0.02)';
                    cryptoPanel.querySelector('.verification-body').innerHTML = `
                        <p class="crypto-desc">Verify packet payload transmission integrity by generating cryptographic handshakes.</p>
                        <button type="button" class="btn btn-secondary btn-full" id="btn-verify-crypto">
                            <i class="fa-solid fa-fingerprint"></i> INITIATE INTEGRITY CHECK
                        </button>
                    `;

                    document.getElementById('btn-verify-crypto').addEventListener('click', handleVerifyClick);
                    alert('Transmission packet sent successfully!');
                }, 1200);
            }
        }, 250);
    });
});
