/**
 * Fujizakura LP - main.js
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- GTAG Mock Function ---
    // Replace with your actual Google Analytics tracking code
    window.gtag = window.gtag || function() {
        console.log('gtag event:', ...arguments);
    };

    function gtag_report_conversion(label) {
        window.gtag('event', 'cta_click', { 'event_label': label });
    }

    // Attach to global scope for inline onclick
    window.gtag_report_conversion = gtag_report_conversion;

    // --- Smooth Scrolling for anchor links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href.length > 1) {
                const targetEl = document.querySelector(href);
                if (targetEl) {
                    e.preventDefault();
                    targetEl.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // --- Sticky CTA Bar ---
    const stickyCTA = document.getElementById('sticky-cta');
    if (stickyCTA) {
        const heroSection = document.getElementById('hero');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                // When hero is not intersecting (i.e., scrolled past it)
                if (!entry.isIntersecting) {
                    stickyCTA.classList.add('visible');
                } else {
                    stickyCTA.classList.remove('visible');
                }
            });
        }, { threshold: 0.1 }); // Adjust threshold as needed

        if(heroSection) {
            observer.observe(heroSection);
        }
    }

    // --- Modal Logic ---
    const openModalTriggers = document.querySelectorAll('[data-modal-trigger]');
    const closeModalTriggers = document.querySelectorAll('[data-modal-close]');
    let activeModal = null;

    const openModal = (modalId) => {
        const modal = document.getElementById(`modal-${modalId}`);
        if (modal) {
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            activeModal = modal;
            activeModal.querySelector('[role="dialog"]').focus();
            gtag('event', 'modal_open', { 'modal_id': modalId });
        }
    };

    const closeModal = () => {
        if (activeModal) {
            activeModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            activeModal = null;
        }
    };

    openModalTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            openModal(trigger.dataset.modalTrigger);
        });
    });

    closeModalTriggers.forEach(trigger => {
        trigger.addEventListener('click', closeModal);
    });

    // Close modal on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeModal) {
            closeModal();
        }
    });

    // --- FAQ Accordion with URL Hash ---
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                // Close other open items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.open) {
                        otherItem.open = false;
                    }
                });
                // Update URL hash
                // history.pushState(null, null, `#${item.id}`);
            }
        });
    });

    // Open FAQ if hash is present on load
    if (window.location.hash.startsWith('#faq-q')) {
        const targetFaq = document.querySelector(window.location.hash);
        if (targetFaq && targetFaq.matches('.faq-item')) {
            targetFaq.open = true;
        }
    }

    // --- Size Diagnosis Modal Logic ---
    const sizeForm = document.getElementById('size-diagnosis-form');
    const sizeResultDiv = document.getElementById('size-result');

    if (sizeForm && sizeResultDiv) {
        sizeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const height = parseInt(document.getElementById('height').value);
            const weight = parseInt(document.getElementById('weight').value);
            const fit = document.getElementById('fit').value;

            if (isNaN(height) || isNaN(weight)) {
                sizeResultDiv.innerHTML = `<p>身長と体重を正しく入力してください。</p>`;
                sizeResultDiv.classList.add('visible');
                return;
            }

            // Simplified sizing logic (replace with your actual logic)
            let recommendedSize = 0;
            const hwRatio = height - 100;

            if (height < 150) recommendedSize = 1;
            else if (height < 160) recommendedSize = 2;
            else if (height < 170) recommendedSize = 3;
            else if (height < 180) recommendedSize = 4;
            else if (height < 190) recommendedSize = 5;
            else recommendedSize = 6;

            if (weight > hwRatio + 10) recommendedSize += 0.5;
            if (weight < hwRatio - 10) recommendedSize -= 0.5;

            if (fit === 'loose') recommendedSize += 0.5;
            if (fit === 'tight') recommendedSize -= 0.5;

            recommendedSize = Math.max(0, Math.min(6, recommendedSize));

            sizeResultDiv.innerHTML = `<p>あなたへのおすすめサイズは <strong style="font-size: 1.5em;">${recommendedSize.toFixed(1).replace('.5', '号半').replace('.0', '号')}</strong> です。</p><p style="font-size:0.8em">※これはあくまで目安です。最終的な判断はサイズ表をご確認ください。</p>`;
            sizeResultDiv.classList.add('visible');
            
            gtag('event', 'size_diagnosed', { 'recommended_size': recommendedSize });
        });
    }
});
