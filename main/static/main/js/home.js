(() => {
    const initSlider = () => {
        const slider = document.getElementById('home-slider');

        if (!slider) {
            return;
        }

        const slides = Array.from(slider.querySelectorAll('.home-slide'));
        const dots = Array.from(slider.querySelectorAll('[data-slide-to]'));
        const prevBtn = slider.querySelector('[data-slider-prev]');
        const nextBtn = slider.querySelector('[data-slider-next]');

        if (!slides.length) {
            return;
        }

        let current = 0;
        let timer = null;

        const show = (index) => {
            current = ((index % slides.length) + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                slide.classList.toggle('is-active', i === current);
            });

            dots.forEach((dot, i) => {
                dot.classList.toggle('is-active', i === current);
            });
        };

        const stop = () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        };

        const start = () => {
            stop();
            timer = setInterval(() => show(current + 1), 6000);
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                show(current - 1);
                start();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                show(current + 1);
                start();
            });
        }

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const index = Number(dot.dataset.slideTo);
                if (!Number.isNaN(index)) {
                    show(index);
                    start();
                }
            });
        });

        show(0);
        start();
    };

    const hslToHex = (h, s, l) => {
        const hue = ((h % 360) + 360) % 360;
        const sat = s / 100;
        const light = l / 100;
        const c = (1 - Math.abs(2 * light - 1)) * sat;
        const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
        const m = light - c / 2;
        let r = 0;
        let g = 0;
        let b = 0;

        if (hue < 60) {
            r = c; g = x;
        } else if (hue < 120) {
            r = x; g = c;
        } else if (hue < 180) {
            g = c; b = x;
        } else if (hue < 240) {
            g = x; b = c;
        } else if (hue < 300) {
            r = x; b = c;
        } else {
            r = c; b = x;
        }

        const toHex = (value) => Math.round((value + m) * 255).toString(16).padStart(2, '0');

        return ('#' + toHex(r) + toHex(g) + toHex(b)).toUpperCase();
    };

    const initWheel = () => {
        const wheel = document.getElementById('home-wheel');

        if (!wheel) {
            return;
        }

        const marker = document.getElementById('home-wheel-marker');
        const codes = Array.from(document.querySelectorAll('#home-wheel-codes .home-wheel-code'));

        if (!marker) {
            return;
        }

        const lights = [30, 45, 60, 75, 88];
        let hue = 0;

        const render = () => {
            const size = wheel.clientWidth || 340;
            const orbit = size * 0.42;
            const rad = (hue * Math.PI) / 180;
            const x = Math.sin(rad) * orbit;
            const y = -Math.cos(rad) * orbit;

            marker.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
            marker.style.background = hslToHex(hue, 100, 50);

            codes.forEach((row, i) => {
                const lightness = lights[i] !== undefined ? lights[i] : 50;
                const hex = hslToHex(hue, 100, lightness);
                const swatch = row.querySelector('.home-wheel-swatch');
                const label = row.querySelector('.home-wheel-hex');

                if (swatch) {
                    swatch.style.background = hex;
                }

                if (label) {
                    label.textContent = hex;
                }
            });
        };

        const tick = () => {
            hue = (hue + 0.75) % 360;
            render();
            window.setTimeout(tick, 16);
        };

        window.addEventListener('resize', render);
        render();
        window.setTimeout(tick, 16);
    };

    const init = () => {
        initSlider();
        initWheel();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
