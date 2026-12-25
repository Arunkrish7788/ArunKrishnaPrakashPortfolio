/**
 * Initializes swipeable multi-photo carousels on project detail pages.
 * Supports touch swipe, mouse drag, prev/next buttons, dot indicators, and arrow keys.
 */
(function () {
    function initCarousel(carousel) {
        const viewport = carousel.querySelector('.carousel-viewport');
        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
        const prevBtn = carousel.querySelector('.carousel-btn.prev');
        const nextBtn = carousel.querySelector('.carousel-btn.next');
        const dotsContainer = carousel.querySelector('.carousel-dots');
        const counter = carousel.querySelector('.carousel-counter');
        const captionEl = carousel.querySelector('.carousel-caption');

        if (!viewport || !track || slides.length === 0) return;

        let currentIndex = 0;
        let isDragging = false;
        let startX = 0;
        let currentDeltaX = 0;
        let activePointerId = null;

        // Build pagination dots
        const dots = slides.map((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot';
            dot.setAttribute('aria-label', `Go to photo ${idx + 1}`);
            dot.addEventListener('click', () => goTo(idx));
            dotsContainer.appendChild(dot);
            return dot;
        });

        function updateUI(offsetPx = 0) {
            const width = viewport.clientWidth || 1;
            const translatePercent = -(currentIndex * 100) + (offsetPx / width) * 100;
            track.style.transform = `translate3d(${translatePercent}%, 0, 0)`;

            if (counter) {
                counter.textContent = `${currentIndex + 1} / ${slides.length}`;
            }

            if (captionEl) {
                const activeSlide = slides[currentIndex];
                const caption = activeSlide.dataset.caption || activeSlide.querySelector('img')?.alt || '';
                captionEl.textContent = caption;
            }

            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === currentIndex);
                dot.setAttribute('aria-current', idx === currentIndex ? 'true' : 'false');
            });
        }

        function goTo(index) {
            currentIndex = (index + slides.length) % slides.length;
            updateUI(0);
        }

        function next() {
            goTo(currentIndex + 1);
        }

        function prev() {
            goTo(currentIndex - 1);
        }

        if (prevBtn) prevBtn.addEventListener('click', prev);
        if (nextBtn) nextBtn.addEventListener('click', next);

        // Pointer drag / touch swipe
        viewport.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            isDragging = true;
            activePointerId = e.pointerId;
            startX = e.clientX;
            currentDeltaX = 0;
            viewport.classList.add('is-dragging');
            track.classList.add('is-dragging');
            viewport.setPointerCapture(e.pointerId);
        });

        viewport.addEventListener('pointermove', (e) => {
            if (!isDragging || e.pointerId !== activePointerId) return;
            currentDeltaX = e.clientX - startX;
            updateUI(currentDeltaX);
        });

        function endDrag(e) {
            if (!isDragging || e.pointerId !== activePointerId) return;
            isDragging = false;
            viewport.classList.remove('is-dragging');
            track.classList.remove('is-dragging');

            const threshold = Math.min(80, (viewport.clientWidth || 300) * 0.18);
            if (currentDeltaX <= -threshold) {
                next();
            } else if (currentDeltaX >= threshold) {
                prev();
            } else {
                updateUI(0);
            }
            currentDeltaX = 0;
            activePointerId = null;
        }

        viewport.addEventListener('pointerup', endDrag);
        viewport.addEventListener('pointercancel', endDrag);

        // Keyboard arrow navigation
        carousel.setAttribute('tabindex', '0');
        carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                next();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                prev();
            }
        });

        // Trackpad horizontal wheel swipe support (debounced)
        let wheelLocked = false;
        viewport.addEventListener('wheel', (e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) {
                e.preventDefault();
                if (wheelLocked) return;
                wheelLocked = true;
                if (e.deltaX > 0) next();
                else prev();
                setTimeout(() => { wheelLocked = false; }, 380);
            }
        }, { passive: false });

        updateUI(0);
    }

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.project-carousel').forEach(initCarousel);
    });
})();
