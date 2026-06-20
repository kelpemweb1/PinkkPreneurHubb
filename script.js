// ==========================================================================
// 1. PAGE LOADER
// ==========================================================================
window.addEventListener('load', () => {
    const loader = document.getElementById('page-loader');
    if (loader) {
        setTimeout(() => loader.classList.add('hidden'), 600);
    }
});

// ==========================================================================
// 2. DARK MODE TOGGLE
// ==========================================================================
const toggleBtn = document.getElementById('dark-mode-toggle');
const currentTheme = localStorage.getItem('theme');

if (currentTheme === 'dark') {
    document.body.classList.add('dark-theme');
    if (toggleBtn) toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        toggleBtn.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
}

// ==========================================================================
// 3. ANIMATED PARTICLE CANVAS BACKGROUND
// ==========================================================================
(function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W; canvas.height = H;

    window.addEventListener('resize', () => {
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W; canvas.height = H;
    });

    const COLORS = ['#ff66a0', '#ff99c3', '#c084fc', '#ff3d87', '#fbbf24'];
    const particles = [];
    const N = Math.min(Math.floor(W * H / 12000), 80);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.r = Math.random() * 2.5 + 0.8;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > W) this.vx *= -1;
            if (this.y < 0 || this.y > H) this.vy *= -1;
        }
        draw() {
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < N; i++) particles.push(new Particle());

    // Floating orbs
    const orbs = [
        { x: W * 0.2, y: H * 0.3, r: 80, color: '#ff66a0', vx: 0.15, vy: 0.1 },
        { x: W * 0.8, y: H * 0.2, r: 60, color: '#c084fc', vx: -0.1, vy: 0.12 },
        { x: W * 0.5, y: H * 0.7, r: 100, color: '#ff99c3', vx: 0.08, vy: -0.08 },
    ];

    function drawOrb(o) {
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        grad.addColorStop(0, o.color + '30');
        grad.addColorStop(1, o.color + '00');
        ctx.globalAlpha = 1;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
    }

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.globalAlpha = (1 - dist / 120) * 0.12;
                    ctx.strokeStyle = '#ff66a0';
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, W, H);

        // Update orbs
        orbs.forEach(o => {
            o.x += o.vx; o.y += o.vy;
            if (o.x < 0 || o.x > W) o.vx *= -1;
            if (o.y < 0 || o.y > H) o.vy *= -1;
            drawOrb(o);
        });

        // Update particles
        particles.forEach(p => { p.update(); p.draw(); });
        connectParticles();

        ctx.globalAlpha = 1;
        requestAnimationFrame(animate);
    }

    animate();
})();

// ==========================================================================
// 4. CURSOR GLOW EFFECT
// ==========================================================================
(function initCursorGlow() {
    const glow = document.querySelector('.cursor-glow');
    if (!glow) return;
    let mx = 0, my = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    function update() {
        glow.style.left = mx + 'px';
        glow.style.top = my + 'px';
        requestAnimationFrame(update);
    }
    update();
})();

// ==========================================================================
// 5. SCROLL REVEAL ANIMATION
// ==========================================================================
(function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealEls.forEach(el => observer.observe(el));
})();

// ==========================================================================
// 6. FAQ ACCORDION (ANIMATED)
// ==========================================================================
(function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const inner = item.querySelector('.faq-answer-inner');
        if (!btn || !answer) return;

        btn.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            // Close all
            faqItems.forEach(i => {
                i.classList.remove('open');
                const a = i.querySelector('.faq-answer');
                if (a) a.style.maxHeight = '0';
            });

            // Open clicked if it was closed
            if (!isOpen) {
                item.classList.add('open');
                answer.style.maxHeight = (inner ? inner.scrollHeight + 40 : 200) + 'px';
            }
        });
    });
})();

// ==========================================================================
// 7. GOOGLE SHEET FORM SUBMIT
// ==========================================================================
const scriptURL = 'https://script.google.com/macros/s/AKfycbvnkng2Ur5evaStLmjBrB8hBNdwCZCO0305Lk8LtQjtG1P-rf0asavVieB4n2vanSOpA/exec';
const form = document.getElementById('submit-to-google-sheet');
const btnSubmit = document.getElementById('btn-text');

if (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (btnSubmit) {
            btnSubmit.innerHTML = 'Mengirim... <i class="fa-solid fa-spinner fa-spin"></i>';
            btnSubmit.disabled = true;
        }
        fetch(scriptURL, { method: 'POST', body: new FormData(form) })
            .then(() => {
                showToast('✅ Pesan terkirim! Tim kami akan menghubungi kamu segera.', 'success');
                if (btnSubmit) {
                    btnSubmit.innerHTML = 'Kirim Sekarang <i class="fa-solid fa-paper-plane"></i>';
                    btnSubmit.disabled = false;
                }
                form.reset();
            })
            .catch(error => {
                showToast('❌ Gagal mengirim. Coba via WhatsApp langsung ya!', 'error');
                if (btnSubmit) {
                    btnSubmit.innerHTML = 'Kirim Sekarang <i class="fa-solid fa-paper-plane"></i>';
                    btnSubmit.disabled = false;
                }
            });
    });
}

// ==========================================================================
// 8. TOAST NOTIFICATION
// ==========================================================================
function showToast(msg, type = 'success') {
    let toast = document.getElementById('toast-notif');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notif';
        toast.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%) translateY(100px);
            background: #fff; color: #1a1a2e; padding: 16px 28px; border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.15); font-weight: 600; font-size: 0.95rem;
            z-index: 9998; transition: all 0.4s cubic-bezier(0.25,0.8,0.25,1);
            border-left: 5px solid #ff66a0; max-width: 400px; text-align: center;
        `;
        document.body.appendChild(toast);
    }
    toast.style.borderLeftColor = type === 'success' ? '#ff66a0' : '#ef4444';
    toast.textContent = msg;
    setTimeout(() => { toast.style.transform = 'translateX(-50%) translateY(0)'; }, 10);
    setTimeout(() => { toast.style.transform = 'translateX(-50%) translateY(100px)'; }, 4000);
}

// ==========================================================================
// 9. PORTFOLIO FILTER
// ==========================================================================
(function initPortfolioFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    if (!filterButtons.length || !portfolioItems.length) return;

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filterValue = button.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const cat = item.getAttribute('data-category');
                if (filterValue === 'all' || cat === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.95)';
                    setTimeout(() => { item.style.display = 'none'; }, 300);
                }
            });
        });
    });
})();

// ==========================================================================
// 10. BACK TO TOP BUTTON
// ==========================================================================
(function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// ==========================================================================
// 11. ANIMATED COUNTER (STATS)
// ==========================================================================
(function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const text = el.getAttribute('data-target') || el.textContent;
            const num = parseInt(text);
            const suffix = text.replace(/[0-9]/g, '');
            let current = 0;
            const step = Math.ceil(num / 50);
            const timer = setInterval(() => {
                current += step;
                if (current >= num) { current = num; clearInterval(timer); }
                el.textContent = current + suffix;
            }, 30);
            observer.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(c => {
        c.setAttribute('data-target', c.textContent);
        observer.observe(c);
    });
})();

// ==========================================================================
// 12. HEADER SCROLL STYLE
// ==========================================================================
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (header) {
        header.style.boxShadow = window.scrollY > 50
            ? '0 2px 30px rgba(255,102,160,0.12)'
            : '0 1px 0 rgba(255,102,160,0.12), 0 4px 20px rgba(0,0,0,0.04)';
    }
});
// ==========================================================================
// 13. INTERACTIVE FLOAT BADGES → INFO PANEL
// ==========================================================================
(function initInfoPanels() {
    const overlay = document.getElementById('info-panel-overlay');
    if (!overlay) return;

    const panelMap = {
        'revisi': 'panel-revisi',
        'pengerjaan': 'panel-pengerjaan',
        'umkm': 'panel-umkm'
    };

    document.querySelectorAll('.interactive-badge').forEach(badge => {
        badge.addEventListener('click', () => {
            const key = badge.getAttribute('data-panel');
            const panelId = panelMap[key];
            if (!panelId) return;

            // Hide all panels
            document.querySelectorAll('.info-panel').forEach(p => p.classList.remove('active'));

            // Show overlay + target panel
            overlay.classList.add('active');
            const panel = document.getElementById(panelId);
            if (panel) panel.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Close buttons
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeAllPanels();
    });

    document.querySelectorAll('.panel-close').forEach(btn => {
        btn.addEventListener('click', closeAllPanels);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAllPanels();
    });

    function closeAllPanels() {
        overlay.classList.remove('active');
        document.querySelectorAll('.info-panel').forEach(p => p.classList.remove('active'));
        document.body.style.overflow = '';
    }
})();

// ==========================================================================
// 14. TRANSLATE WIDGET TOGGLE
// ==========================================================================
(function initTranslate() {
    const btn = document.getElementById('translate-btn');
    const dropdown = document.getElementById('translate-dropdown');
    if (!btn || !dropdown) return;

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && e.target !== btn) {
            dropdown.classList.remove('open');
        }
    });
})();