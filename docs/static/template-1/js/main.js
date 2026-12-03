/* ============================================
   LOVOSON HCW TEMPLATE 1 — Main JS (Preview Ready)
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
    const hours = cfg.hours || 'Mon to Sat 7am to 7pm';
    const aboutBlurb = cfg.aboutBlurb || 'Licensed, local specialists focused on reliable work and upfront pricing.';

    /* ─── 0. PRELOADER (snappy for mobile preview) ─── */
    const preloader = document.getElementById('preloader');
    if (preloader) {
        const dismiss = () => {
            preloader.classList.add('loaded');
            setTimeout(() => { if (preloader.parentNode) preloader.parentNode.removeChild(preloader); }, 500);
        };
        if (document.readyState === 'complete') {
            setTimeout(dismiss, 180);
        } else {
            window.addEventListener('load', () => setTimeout(dismiss, 220));
        }
        setTimeout(dismiss, 1800);
    }

    /* ─── 1. SCROLL ANIMATIONS ─── */
    const animElements = document.querySelectorAll('.anim-fade-up, .anim-slide-left, .anim-slide-right');
    if (animElements.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const parent = entry.target.parentElement;
                    const gridParents = [
                        'services-grid', 'services-grid-9', 'gallery-grid',
                        'reviews-grid', 'stats-grid', 'values-grid', 'process-grid'
                    ];
                    if (parent && gridParents.some(c => parent.classList.contains(c))) {
                        const siblings = Array.from(parent.children);
                        const idx = siblings.indexOf(entry.target);
                        entry.target.style.transitionDelay = `${idx * 0.08}s`;
                    }
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: '0px 0px -10px 0px' });
        animElements.forEach(el => observer.observe(el));
    } else {
        animElements.forEach(el => el.classList.add('in-view'));
    }

    /* ─── 2. NAVBAR SCROLL ─── */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 60);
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
        modalOverlay.style.display = 'flex';
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('active');
        setTimeout(() => { modalOverlay.style.display = 'none'; }, 250);
        document.body.style.overflow = '';
    }

    openModalBtns.forEach(b => b.addEventListener('click', openModal));
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) {
        modalOverlay.style.display = 'none';
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }

    /* ─── 6. FORM SUBMISSION (clean demo UX) ─── */
    ['contact-form-element', 'quote-form', 'hero-quote-form'].forEach(id => {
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
                btn.innerHTML = '<i class="fas fa-check"></i> Request Sent! Instant SMS Confirmation Live on Launch.';
                btn.style.background = '#166534';
                btn.disabled = true;
                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.style.background = '';
                    btn.disabled = false;
                    form.reset();
                    if (id === 'quote-form') closeModal();
                }, 3200);
            });
        }
    });

    /* ─── 7. CHAT WIDGET ─── */
    const waFab = document.getElementById('wa-fab');
    const waChatWindow = document.getElementById('wa-chat-window');
    const waClose = document.getElementById('wa-close');
    const waInput = document.getElementById('wa-input');
    const waSend = document.getElementById('wa-send');
    const waChatBody = document.getElementById('wa-chat-body');

    const KB = {
        services: `Here is what ${businessName} handles:\n\n${services.map(s => `• ${s}`).join('\n')}\n\nEvery estimate is 100% free.`,
        areas: `We serve ${location} and surrounding neighborhoods.\n\nCall ${phone} to confirm same day availability.`,
        contact: `Phone: ${phone}\nLocation: ${location}\nHours: ${hours}\n\nWe respond fast, usually within minutes.`,
        quote: `All estimates are 100% FREE!\n\n1. Call or text ${phone}\n2. Fill out the quick quote form on this page\n\nOur team follows up fast.`,
        about: `${businessName}: ${aboutBlurb}`,
        pricing: `We give clear, upfront pricing before any work begins with zero hidden fees.\n\nCall ${phone} or request a free estimate right on this page.`
    };

    function getAIResponse(msg) {
        const lower = msg.toLowerCase();
        if (lower.includes('service') || lower.includes('offer') || lower.includes('do you') || lower.includes('what')) return KB.services;
        if (lower.includes('area') || lower.includes('where') || lower.includes('location') || lower.includes('serve')) return KB.areas;
        if (lower.includes('contact') || lower.includes('phone') || lower.includes('call') || lower.includes('text') || lower.includes('reach') || lower.includes('hours')) return KB.contact;
        if (lower.includes('quote') || lower.includes('estimate') || lower.includes('free') || lower.includes('price') || lower.includes('cost') || lower.includes('how much')) return KB.quote;
        if (lower.includes('about') || lower.includes('who') || lower.includes('company') || lower.includes('license')) return KB.about;
        if (lower.includes('pay') || lower.includes('cash') || lower.includes('charge') || lower.includes('money')) return KB.pricing;
        return `Thanks for messaging ${businessName}!\n\nI can help with:\n• Our services\n• Service areas and hours\n• Free estimates\n\nOr call us directly at ${phone}.`;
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
        if (quickReplies) {
            waChatBody.insertBefore(msgDiv, quickReplies);
        } else {
            waChatBody.appendChild(msgDiv);
        }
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
        typing.className = 'wa-msg wa-msg-bot';
        typing.innerHTML = '<p>Typing...</p>';
        waChatBody.appendChild(typing);
        waChatBody.scrollTop = waChatBody.scrollHeight;
        setTimeout(() => {
            typing.remove();
            addMessage(getAIResponse(msg), true);
        }, 600);
    }

    if (waFab && waChatWindow) {
        waFab.addEventListener('click', () => waChatWindow.classList.toggle('open'));
        if (waClose) waClose.addEventListener('click', () => waChatWindow.classList.remove('open'));
    }
    if (waSend) waSend.addEventListener('click', () => handleUserMessage(waInput.value));
    if (waInput) waInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleUserMessage(waInput.value);
    });
    document.querySelectorAll('.wa-quick').forEach(btn => {
        btn.addEventListener('click', () => handleUserMessage(btn.dataset.msg));
    });

    /* ─── 8. NOTIFICATION BUBBLE ─── */
    const notifBubble = document.getElementById('wa-notif-bubble');
    const notifText = document.getElementById('wa-notif-text');
    const NOTIF_MESSAGES = Array.isArray(cfg.notifications) && cfg.notifications.length
        ? cfg.notifications
        : [`Need a quote in ${location}? Tap to chat!`];

    let notifIndex = 0;
    let notifTimer = null;
    let notifHideTimer = null;
    let bubbleDismissed = false;

    function showNotif() {
        if (bubbleDismissed || !notifBubble) return;
        if (waChatWindow && waChatWindow.classList.contains('open')) return;
        if (notifText) notifText.textContent = NOTIF_MESSAGES[notifIndex % NOTIF_MESSAGES.length];
        notifIndex++;
        notifBubble.classList.add('show');
        clearTimeout(notifHideTimer);
        notifHideTimer = setTimeout(() => notifBubble.classList.remove('show'), 4000);
    }

    if (notifBubble) {
        setTimeout(() => {
            showNotif();
            notifTimer = setInterval(showNotif, 9000);
        }, 3500);

        if (waFab) {
            waFab.addEventListener('click', () => {
                bubbleDismissed = true;
                notifBubble.classList.remove('show');
                clearInterval(notifTimer);
                clearTimeout(notifHideTimer);
            });
        }
        notifBubble.style.pointerEvents = 'auto';
        notifBubble.style.cursor = 'pointer';
        notifBubble.addEventListener('click', () => {
            if (waChatWindow) waChatWindow.classList.add('open');
            bubbleDismissed = true;
            notifBubble.classList.remove('show');
            clearInterval(notifTimer);
        });
    }

    /* ─── 9. MOBILE STICKY BAR ─── */
    const mobileSticky = document.getElementById('mobile-sticky');
    if (mobileSticky) mobileSticky.classList.add('visible');

    /* ─── 10. ORB PARALLAX & CARD TILT ─── */
    window.addEventListener('mousemove', (e) => {
        const orbs = document.querySelectorAll('.orb');
        const mx = e.clientX / window.innerWidth - 0.5;
        const my = e.clientY / window.innerHeight - 0.5;
        orbs.forEach((orb, i) => {
            const depth = (i + 1) * 10;
            orb.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
        });
    });

    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => card.style.transform = '');
    });

    /* ─── 11. STAT COUNTER ANIMATION ─── */
    const stats = document.querySelectorAll('.stat-number');
    if (stats.length && 'IntersectionObserver' in window) {
        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const span = el.querySelector('span');
                    if (span) {
                        const raw = span.textContent.trim();
                        const numMatch = raw.match(/^[\d.]+/);
                        if (numMatch) {
                            const target = parseFloat(numMatch[0]);
                            const isFloat = numMatch[0].includes('.');
                            let current = 0;
                            const step = target / 30;
                            const timer = setInterval(() => {
                                current += step;
                                if (current >= target) { current = target; clearInterval(timer); }
                                span.textContent = isFloat ? current.toFixed(1) : Math.floor(current);
                            }, 25);
                        }
                    }
                    countObserver.unobserve(el);
                }
            });
        }, { threshold: 0.4 });
        stats.forEach(s => countObserver.observe(s));
    }

    /* ─── 12. REVIEW MODAL ─── */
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
        if (reviewModal) { reviewModal.classList.add('active'); document.body.style.overflow = 'hidden'; }
    }
    function closeReviewModal() {
        if (reviewModal) { reviewModal.classList.remove('active'); document.body.style.overflow = ''; }
    }

    if (openReviewBtn) openReviewBtn.addEventListener('click', openReviewModal);
    if (stickyReviewBtn) stickyReviewBtn.addEventListener('click', (e) => { e.preventDefault(); openReviewModal(); });
    if (reviewModalClose) reviewModalClose.addEventListener('click', closeReviewModal);
    if (reviewModal) reviewModal.addEventListener('click', (e) => { if (e.target === reviewModal) closeReviewModal(); });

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
                btn.textContent = 'Send Feedback';
                btn.disabled = false;
                showStep(stepDone);
            }, 900);
        });
    }

    const skipBtn = document.getElementById('review-skip-btn');
    const doneCloseBtn = document.getElementById('review-done-close');
    if (skipBtn) skipBtn.addEventListener('click', closeReviewModal);
    if (doneCloseBtn) doneCloseBtn.addEventListener('click', closeReviewModal);
});
