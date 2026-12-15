(() => {
    const init = () => {
        const toggle = document.querySelector('.nav-toggle');
        const nav = document.getElementById('site-nav');

        if (toggle && nav) {
            const setMenuState = (open) => {
                nav.classList.toggle('is-open', open);
                toggle.classList.toggle('is-active', open);
                toggle.setAttribute('aria-expanded', String(open));
            };

            document.addEventListener('click', (event) => {
                const target = event.target;

                if (toggle.contains(target)) {
                    setMenuState(!nav.classList.contains('is-open'));
                    return;
                }

                if (nav.contains(target)) {
                    if (target.closest('a')) {
                        setMenuState(false);
                    }
                    return;
                }

                if (nav.classList.contains('is-open')) {
                    setMenuState(false);
                }
            });

            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    setMenuState(false);
                }
            });

            window.addEventListener('resize', () => {
                if (window.innerWidth > 767) {
                    setMenuState(false);
                }
            });
        }

        const button = document.getElementById('check-btn');
        const result = document.getElementById('js-result');

        if (button && result) {
            button.addEventListener('click', () => {
                result.textContent = 'JavaScript подключён и работает.';
            });
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
