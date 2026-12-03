/* ============================================
   HCW TEMPLATE 3 — Main JS (Preview Ready)
   Reads dynamic contractor metadata from window.__MOCKUP_CONFIG__
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const cfg = window.__MOCKUP_CONFIG__ || {};
    const services = Array.isArray(cfg.services) && cfg.services.length
        ? cfg.services
        : ['Core Service 1', 'Core Service 2', 'Core Service 3'];
    const businessName = cfg.businessName || 'Our Team';
    const location = cfg.location || 'Your Area';
    const phone = cfg.phone || '';
    const email = cfg.email || '';
    const hours = cfg.hours || 'Mon to Sat 7am to 7pm';
    const aboutBlurb = cfg.aboutBlurb || 'Licensed local specialists committed to reliable results and upfront pricing.';

    /* ─── 0. PRELOADER (snappy) ─── */
    const preloader = document.getElementById('preloader');
    if (preloader) {
        const dismiss = () => {
            preloader.style.opacity = '0';
            preloader.style.pointerEvents = 'none';
            setTimeout(() => { if (preloader.parentNode) preloader.remove(); }, 350);
        };
        if (document.readyState === 'complete') {
            setTimeout(dismiss, 180);
        } else {
            window.addEventListener('load', () => setTimeout(dismiss, 220));
        }
        setTimeout(dismiss, 1800);
    }

    /* ─── 2. NAVBAR SCROLL EFFECT ─── */
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (navbar) {
            navbar.classList.toggle('scrolled', y > 60);
            navbar.classList.toggle('nav-hidden', y > lastScroll && y > 300);
        }
        lastScroll = y;
    });

    /* ─── 3. MOBILE MENU ─── */
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');
    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

    /* ─── 4. SMOOTH SCROLLING ─── */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id === '#' || id === '#quote-modal' || id === '#demo-submit') return;
            e.preventDefault();
            const el = document.querySelector(id);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    /* ─── 5. QUOTE MODAL ─── */
    const modalOverlay = document.getElementById('quote-modal');
    const modalClose = document.getElementById('modal-close');
    const openModalBtns = document.querySelectorAll('[href="#quote-modal"]');

    function openModal(e) {
        if (e) e.preventDefault();
        if (!modalOverlay) return;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    openModalBtns.forEach(b => b.addEventListener('click', openModal));
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }

    /* ─── 6. FORM SUBMISSION ─── */
    ['contact-form', 'quote-form', 'hero-quote-form'].forEach(id => {
        const form = document.getElementById(id);
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const btn = form.querySelector('button[type="submit"]');
                const original = btn.innerHTML;
                const webhookUrl = form.getAttribute('action');
                if (webhookUrl && webhookUrl.startsWith('http')) {
                    const formData = new FormData(form);
                    fetch(webhookUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(Object.fromEntries(formData.entries()))
                    }).catch(() => {});
                }
                btn.innerHTML = '✓ Sent! Instant SMS Follow Up Live on Launch';
                btn.style.background = '#16a34a';
                btn.disabled = true;
                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.style.background = '';
                    btn.disabled = false;
                    form.reset();
                    if (id === 'quote-form') closeModal();
                }, 3000);
            });
        }
    });

    /* ─── 7. SCROLL ANIMATIONS ─── */
    const animElements = document.querySelectorAll('.anim-fade-up, .anim-slide-left, .anim-slide-right');
    if (animElements.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const parent = entry.target.parentElement;
                    if (parent && (parent.classList.contains('services-grid') || parent.classList.contains('gallery-grid') || parent.classList.contains('reviews-grid') || parent.classList.contains('stats-grid'))) {
                        const siblings = Array.from(parent.children);
                        const idx = siblings.indexOf(entry.target);
                        entry.target.style.transitionDelay = `${idx * 0.08}s`;
                    }
                    entry.target.classList.add('anim-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
        animElements.forEach(el => observer.observe(el));
    } else {
        animElements.forEach(el => el.classList.add('anim-visible'));
    }

    /* ─── 8. AI CHAT WIDGET ─── */
    const waFab = document.getElementById('wa-fab');
    const waChatWindow = document.getElementById('wa-chat-window');
    const waClose = document.getElementById('wa-close');
    const waInput = document.getElementById('wa-input');
    const waSend = document.getElementById('wa-send');
    const waChatBody = document.getElementById('wa-chat-body');

    const KB = {
        services: `Here is what ${businessName} offers:\n\n${services.map(s => `• ${s}`).join('\n')}\n\nWant a free estimate on any of these?`,
        areas: `We serve ${location} and surrounding neighborhoods. Call ${phone} to check availability.`,
        hours: `Hours: ${hours}\nPhone: ${phone}${email ? `\nEmail: ${email}` : ''}`,
        quote: `All estimates are free! Call ${phone} or fill out the quick quote form on this page and our team will reply fast.`,
        about: `${businessName}: ${aboutBlurb}`,
        payment: 'We accept cash, check, and all major credit and debit cards with upfront pricing before we start.'
    };

    function getAIResponse(msg) {
        const lower = msg.toLowerCase();
        if (lower.includes('service') || lower.includes('offer') || lower.includes('do you do')) return KB.services;
        if (lower.includes('area') || lower.includes('serve') || lower.includes('location') || lower.includes('where')) return KB.areas;
        if (lower.includes('hour') || lower.includes('open') || lower.includes('contact') || lower.includes('phone') || lower.includes('call')) return KB.hours;
        if (lower.includes('quote') || lower.includes('estimate') || lower.includes('price') || lower.includes('cost') || lower.includes('free')) return KB.quote;
        if (lower.includes('about') || lower.includes('who') || lower.includes('company')) return KB.about;
        if (lower.includes('pay') || lower.includes('cash') || lower.includes('credit')) return KB.payment;
        return `Thanks for messaging ${businessName}! I can help with our services, service areas, hours, or a free estimate. Or call ${phone} directly.`;
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }

    function addMessage(text, isBot = false) {
        const quickReplies = document.getElementById('wa-quick-replies');
        const msgDiv = document.createElement('div');
        msgDiv.className = `wa-msg ${isBot ? 'wa-msg-bot' : 'wa-msg-user'}`;
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        msgDiv.innerHTML = `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p><span class="wa-time">${time}</span>`;
        if (quickReplies) waChatBody.insertBefore(msgDiv, quickReplies);
        else waChatBody.appendChild(msgDiv);
        waChatBody.scrollTop = waChatBody.scrollHeight;
        return msgDiv;
    }

    function handleUserMessage(msg) {
        if (!msg || !msg.trim()) return;
        addMessage(msg, false);
        if (waInput) waInput.value = '';
        const qr = document.getElementById('wa-quick-replies');
        if (qr) qr.style.display = 'none';
        const typing = document.createElement('div');
        typing.className = 'wa-msg wa-msg-bot wa-typing';
        typing.innerHTML = '<p><span class="typing-dots"><span>.</span><span>.</span><span>.</span></span></p>';
        waChatBody.appendChild(typing);
        waChatBody.scrollTop = waChatBody.scrollHeight;
        setTimeout(() => {
            typing.remove();
            addMessage(getAIResponse(msg), true);
        }, 650);
    }

    if (waFab && waChatWindow) {
        waFab.addEventListener('click', () => {
            waChatWindow.classList.toggle('open');
            waFab.classList.toggle('active');
        });
        if (waClose) {
            waClose.addEventListener('click', () => {
                waChatWindow.classList.remove('open');
                waFab.classList.remove('active');
            });
        }
    }
    if (waSend) waSend.addEventListener('click', () => handleUserMessage(waInput.value));
    if (waInput) waInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleUserMessage(waInput.value);
    });
    document.querySelectorAll('.wa-quick').forEach(btn => {
        btn.addEventListener('click', () => handleUserMessage(btn.dataset.msg));
    });

    /* ─── 9. MOBILE STICKY BAR ─── */
    const mobileSticky = document.getElementById('mobile-sticky');
    if (mobileSticky) {
        window.addEventListener('scroll', () => {
            mobileSticky.classList.toggle('visible', window.scrollY > 400);
        });
    }

    /* ─── 10. PARALLAX ORBS & CARD TILT ─── */
    window.addEventListener('mousemove', (e) => {
        const orbs = document.querySelectorAll('.orb');
        const mx = e.clientX / window.innerWidth - 0.5;
        const my = e.clientY / window.innerHeight - 0.5;
        orbs.forEach((orb, i) => {
            const depth = (i + 1) * 12;
            orb.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
        });
    });

    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    /* ─── 11. REVIEW MODAL ─── */
    const reviewModal = document.getElementById('review-modal');
    const reviewModalClose = document.getElementById('review-modal-close');
    const openReviewBtn = document.getElementById('open-review-btn');
    const stickyReviewBtn = document.getElementById('sticky-review-btn');
    const step1 = document.getElementById('review-step-1');
    const stepFeed = document.getElementById('review-step-feedback');
    const stepGoogle = document.getElementById('review-step-google');
    const stepDone = document.getElementById('review-step-done');
    const stars = document.querySelectorAll('.star');

    function showStep(step) {
        [step1, stepFeed, stepGoogle, stepDone].forEach(s => { if (s) s.classList.add('hidden'); });
        if (step) step.classList.remove('hidden');
    }
    function openReviewModal(e) {
        if (e) e.preventDefault();
        showStep(step1);
        stars.forEach(s => s.classList.remove('active', 'hover'));
        if (reviewModal) { reviewModal.classList.add('active'); document.body.style.overflow = 'hidden'; }
    }
    function closeReviewModal() {
        if (reviewModal) { reviewModal.classList.remove('active'); document.body.style.overflow = ''; }
    }

    if (openReviewBtn) openReviewBtn.addEventListener('click', openReviewModal);
    if (stickyReviewBtn) stickyReviewBtn.addEventListener('click', openReviewModal);
    if (reviewModalClose) reviewModalClose.addEventListener('click', closeReviewModal);
    if (reviewModal) reviewModal.addEventListener('click', (e) => { if (e.target === reviewModal) closeReviewModal(); });
    const skipBtn = document.getElementById('review-skip-btn');
    const doneCloseBtn = document.getElementById('review-done-close');
    if (skipBtn) skipBtn.addEventListener('click', closeReviewModal);
    if (doneCloseBtn) doneCloseBtn.addEventListener('click', closeReviewModal);

    stars.forEach((star, idx) => {
        star.addEventListener('mouseenter', () => stars.forEach((s, i) => s.classList.toggle('hover', i <= idx)));
        star.addEventListener('mouseleave', () => stars.forEach(s => s.classList.remove('hover')));
        star.addEventListener('click', () => {
            const rating = parseInt(star.dataset.value, 10);
            stars.forEach((s, i) => { s.classList.toggle('active', i < rating); s.classList.remove('hover'); });
            setTimeout(() => showStep(rating <= 3 ? stepFeed : stepGoogle), 300);
        });
    });

    const privateFeedbackForm = document.getElementById('private-feedback-form');
    if (privateFeedbackForm) {
        privateFeedbackForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = privateFeedbackForm.querySelector('button[type="submit"]');
            btn.textContent = 'Sending...';
            btn.disabled = true;
            setTimeout(() => {
                privateFeedbackForm.reset();
                btn.textContent = 'Send Private Feedback';
                btn.disabled = false;
                showStep(stepDone);
            }, 900);
        });
    }
});
