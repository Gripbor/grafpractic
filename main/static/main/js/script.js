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

        const colorsContainer = document.querySelector('.palette-edit-colors');
        const addColorBtn = document.getElementById('palette-add-color');

        if (colorsContainer && addColorBtn) {
            const MAX_COLORS = 10;
            const NEW_COLOR = '#8c8c8c';

            const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

            const toHexColor = (value) => ('0' + value.toString(16)).slice(-2);

            const hexToRgb = (hex) => {
                const value = hex.replace('#', '');
                return {
                    r: parseInt(value.slice(0, 2), 16),
                    g: parseInt(value.slice(2, 4), 16),
                    b: parseInt(value.slice(4, 6), 16),
                };
            };

            const rgbToHex = (r, g, b) => '#' + toHexColor(clamp(Math.round(r), 0, 255)) + toHexColor(clamp(Math.round(g), 0, 255)) + toHexColor(clamp(Math.round(b), 0, 255));

            const rgbToCmyk = (r, g, b) => {
                const rn = r / 255;
                const gn = g / 255;
                const bn = b / 255;
                const k = 1 - Math.max(rn, gn, bn);
                if (k >= 1) {
                    return { c: 0, m: 0, y: 0, k: 100 };
                }
                return {
                    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
                    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
                    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
                    k: Math.round(k * 100),
                };
            };

            const cmykToRgb = (c, m, y, k) => {
                const cn = clamp(c, 0, 100) / 100;
                const mn = clamp(m, 0, 100) / 100;
                const yn = clamp(y, 0, 100) / 100;
                const kn = clamp(k, 0, 100) / 100;
                return {
                    r: Math.round(255 * (1 - cn) * (1 - kn)),
                    g: Math.round(255 * (1 - mn) * (1 - kn)),
                    b: Math.round(255 * (1 - yn) * (1 - kn)),
                };
            };

            const getItems = () => Array.from(colorsContainer.querySelectorAll('.palette-edit-color'));

            const menu = document.getElementById('palette-color-menu');
            const menuHex = menu ? menu.querySelector('.palette-menu-hex') : null;
            const menuR = menu ? menu.querySelector('.palette-menu-r') : null;
            const menuG = menu ? menu.querySelector('.palette-menu-g') : null;
            const menuB = menu ? menu.querySelector('.palette-menu-b') : null;
            const menuC = menu ? menu.querySelector('.palette-menu-c') : null;
            const menuM = menu ? menu.querySelector('.palette-menu-m') : null;
            const menuY = menu ? menu.querySelector('.palette-menu-y') : null;
            const menuK = menu ? menu.querySelector('.palette-menu-k') : null;

            let menuItem = null;

            const setItemColor = (item, hex) => {
                const input = item.querySelector('.palette-edit-input');
                const hexLabel = item.querySelector('.palette-edit-hex');
                if (input) {
                    input.value = hex;
                }
                item.style.backgroundColor = hex;
                if (hexLabel) {
                    hexLabel.textContent = hex.toUpperCase();
                }
            };

            const fillMenuFromColor = (hex, keepHex) => {
                const rgb = hexToRgb(hex);
                const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
                if (!keepHex && menuHex) {
                    menuHex.value = hex;
                }
                if (menuR) menuR.value = rgb.r;
                if (menuG) menuG.value = rgb.g;
                if (menuB) menuB.value = rgb.b;
                if (menuC) menuC.value = cmyk.c;
                if (menuM) menuM.value = cmyk.m;
                if (menuY) menuY.value = cmyk.y;
                if (menuK) menuK.value = cmyk.k;
            };

            const positionMenu = (item) => {
                if (!menu) {
                    return;
                }
                const rect = item.getBoundingClientRect();
                const menuRect = menu.getBoundingClientRect();
                const margin = 12;
                let left = rect.right + margin;
                if (left + menuRect.width > window.innerWidth - margin) {
                    left = rect.left - menuRect.width - margin;
                }
                if (left < margin) {
                    left = Math.max(margin, (window.innerWidth - menuRect.width) / 2);
                }
                let top = rect.top + (rect.height - menuRect.height) / 2;
                top = Math.min(Math.max(margin, top), Math.max(margin, window.innerHeight - menuRect.height - margin));
                menu.style.left = left + 'px';
                menu.style.top = top + 'px';
            };

            const openMenu = (item) => {
                if (!menu || !menuHex) {
                    return;
                }
                menuItem = item;
                const input = item.querySelector('.palette-edit-input');
                fillMenuFromColor(input ? input.value : '#000000', false);
                menu.hidden = false;
                positionMenu(item);
            };

            const closeMenu = () => {
                if (!menu) {
                    return;
                }
                menu.hidden = true;
                menuItem = null;
            };

            if (menu && menuHex && menuR && menuG && menuB && menuC && menuM && menuY && menuK) {
                menuHex.addEventListener('input', () => {
                    if (!menuItem) {
                        return;
                    }
                    let value = menuHex.value.trim();
                    if (value.charAt(0) !== '#') {
                        value = '#' + value;
                    }
                    if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
                        return;
                    }
                    const hex = value.toLowerCase();
                    setItemColor(menuItem, hex);
                    fillMenuFromColor(hex, true);
                });

                const applyRgb = () => {
                    if (!menuItem) {
                        return;
                    }
                    const r = clamp(parseInt(menuR.value, 10) || 0, 0, 255);
                    const g = clamp(parseInt(menuG.value, 10) || 0, 0, 255);
                    const b = clamp(parseInt(menuB.value, 10) || 0, 0, 255);
                    const hex = rgbToHex(r, g, b);
                    setItemColor(menuItem, hex);
                    fillMenuFromColor(hex, false);
                    menuR.value = r;
                    menuG.value = g;
                    menuB.value = b;
                };

                menuR.addEventListener('input', applyRgb);
                menuG.addEventListener('input', applyRgb);
                menuB.addEventListener('input', applyRgb);

                const applyCmyk = () => {
                    if (!menuItem) {
                        return;
                    }
                    const c = clamp(parseInt(menuC.value, 10) || 0, 0, 100);
                    const m = clamp(parseInt(menuM.value, 10) || 0, 0, 100);
                    const y = clamp(parseInt(menuY.value, 10) || 0, 0, 100);
                    const k = clamp(parseInt(menuK.value, 10) || 0, 0, 100);
                    const rgb = cmykToRgb(c, m, y, k);
                    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
                    setItemColor(menuItem, hex);
                    fillMenuFromColor(hex, false);
                    menuC.value = c;
                    menuM.value = m;
                    menuY.value = y;
                    menuK.value = k;
                };

                menuC.addEventListener('input', applyCmyk);
                menuM.addEventListener('input', applyCmyk);
                menuY.addEventListener('input', applyCmyk);
                menuK.addEventListener('input', applyCmyk);

                document.addEventListener('click', (event) => {
                    if (menu.hidden) {
                        return;
                    }
                    if (menu.contains(event.target)) {
                        return;
                    }
                    if (event.target.closest('[data-action="info"]')) {
                        return;
                    }
                    closeMenu();
                });

                document.addEventListener('keydown', (event) => {
                    if (event.key === 'Escape') {
                        closeMenu();
                    }
                });

                window.addEventListener('scroll', () => {
                    closeMenu();
                }, true);
            }

            const reindex = () => {
                const items = getItems();

                items.forEach((item, index) => {
                    const input = item.querySelector('.palette-edit-input');
                    const hex = item.querySelector('.palette-edit-hex');
                    const up = item.querySelector('[data-action="up"]');
                    const down = item.querySelector('[data-action="down"]');
                    const remove = item.querySelector('[data-action="remove"]');

                    if (input) {
                        input.name = 'color' + (index + 1);
                        input.setAttribute('aria-label', 'Цвет ' + (index + 1));
                        if (hex) {
                            hex.textContent = input.value.toUpperCase();
                        }
                    }
                    if (up) up.disabled = index === 0;
                    if (down) down.disabled = index === items.length - 1;
                    if (remove) remove.disabled = items.length <= 1;
                });

                addColorBtn.disabled = items.length >= MAX_COLORS;
            };

            const createItem = (color) => {
                const item = document.createElement('div');
                item.className = 'palette-edit-color';
                item.draggable = true;
                item.style.backgroundColor = color;

                const input = document.createElement('input');
                input.className = 'palette-edit-input';
                input.type = 'color';
                input.value = color;

                const hex = document.createElement('span');
                hex.className = 'palette-hex palette-edit-hex';
                hex.textContent = color.toUpperCase();

                const actions = document.createElement('div');
                actions.className = 'palette-edit-actions';
                actions.innerHTML = '<button class="palette-edit-btn palette-edit-info" type="button" data-action="info" aria-label="Информация о цвете"><svg class="palette-edit-info-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg></button><button class="palette-edit-btn" type="button" data-action="up" aria-label="Переместить вверх">↑</button><button class="palette-edit-btn" type="button" data-action="down" aria-label="Переместить вниз">↓</button><button class="palette-edit-btn" type="button" data-action="remove" aria-label="Удалить цвет">×</button>';

                item.appendChild(input);
                item.appendChild(hex);
                item.appendChild(actions);

                return item;
            };

            addColorBtn.addEventListener('click', () => {
                if (getItems().length >= MAX_COLORS) {
                    return;
                }
                colorsContainer.appendChild(createItem(NEW_COLOR));
                reindex();
            });

            colorsContainer.addEventListener('click', (event) => {
                const actionButton = event.target.closest('.palette-edit-btn');
                if (actionButton) {
                    const item = actionButton.closest('.palette-edit-color');
                    if (!item) {
                        return;
                    }

                    const items = getItems();
                    const index = items.indexOf(item);
                    const action = actionButton.dataset.action;

                    if (action === 'info') {
                        openMenu(item);
                        return;
                    }

                    if (action === 'remove') {
                        if (items.length > 1) {
                            closeMenu();
                            item.remove();
                        }
                    } else if (action === 'up' && index > 0) {
                        closeMenu();
                        colorsContainer.insertBefore(item, items[index - 1]);
                    } else if (action === 'down' && index < items.length - 1) {
                        closeMenu();
                        colorsContainer.insertBefore(item, items[index + 1].nextSibling);
                    }

                    reindex();
                    return;
                }
            });

            const syncFromInput = (event) => {
                const input = event.target.closest('.palette-edit-input');
                if (!input) {
                    return;
                }
                const item = input.closest('.palette-edit-color');
                item.style.backgroundColor = input.value;
                const hex = item.querySelector('.palette-edit-hex');
                if (hex) {
                    hex.textContent = input.value.toUpperCase();
                }
                if (menu && !menu.hidden && menuItem === item) {
                    fillMenuFromColor(input.value, false);
                }
            };

            colorsContainer.addEventListener('input', syncFromInput);
            colorsContainer.addEventListener('change', syncFromInput);

            let dragged = null;

            colorsContainer.addEventListener('dragstart', (event) => {
                const item = event.target.closest('.palette-edit-color');
                if (!item) {
                    return;
                }
                closeMenu();
                dragged = item;
                item.classList.add('is-dragging');
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', '');
            });

            colorsContainer.addEventListener('dragover', (event) => {
                if (!dragged) {
                    return;
                }
                event.preventDefault();
                const over = event.target.closest('.palette-edit-color');
                if (!over || over === dragged) {
                    return;
                }
                const rect = over.getBoundingClientRect();
                const after = (event.clientY - rect.top) > rect.height / 2;
                colorsContainer.insertBefore(dragged, after ? over.nextSibling : over);
            });

            colorsContainer.addEventListener('dragend', () => {
                if (dragged) {
                    dragged.classList.remove('is-dragging');
                }
                dragged = null;
                reindex();
            });

            reindex();
        }

        const copyText = async (text) => {
            if (navigator.clipboard && window.isSecureContext) {
                const done = await navigator.clipboard.writeText(text).then(() => true).catch(() => false);
                if (done) {
                    return true;
                }
            }

            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            let copied = false;
            try {
                copied = document.execCommand('copy');
            } catch (error) {
                copied = false;
            }
            textarea.remove();
            return copied;
        };

        const copyHexLabel = async (label) => {
            const hex = label.dataset.hex || label.textContent.trim();
            if (!hex) {
                return;
            }
            const copied = await copyText(hex);
            if (!copied) {
                return;
            }
            label.dataset.hex = hex;
            label.textContent = 'Скопировано';
            clearTimeout(label._copyTimer);
            label._copyTimer = setTimeout(() => {
                label.textContent = hex;
            }, 1200);
        };

        document.addEventListener('click', (event) => {
            const hexLabel = event.target.closest('.palette-color .palette-hex');
            if (hexLabel) {
                copyHexLabel(hexLabel);
            }
        });

        const wheel = document.getElementById('color-wheel');

        if (wheel && wheel.getContext) {
            const wheelCtx = wheel.getContext('2d');
            const mainSwatch = document.getElementById('color-main-swatch');
            const mainHex = document.getElementById('color-main-hex');
            const paletteEl = document.getElementById('color-palette');
            const schemesEl = document.getElementById('color-schemes');
            const copyBtn = document.getElementById('color-copy');
            const lightnessEl = document.getElementById('color-lightness');
            const lightnessMarker = document.getElementById('color-lightness-marker');

            let baseHue = 245;
            let baseSat = 70;
            let baseLight = 50;
            let scheme = 'mono';
            let currentPalette = [];
            let wheelImage = null;

            const limit = (value, min, max) => Math.min(max, Math.max(min, value));

            const hexPart = (value) => ('0' + value.toString(16)).slice(-2);

            const hslToRgb = (h, s, l) => {
                const hue = ((h % 360) + 360) % 360;
                const sat = limit(s, 0, 100) / 100;
                const lig = limit(l, 0, 100) / 100;
                const c = (1 - Math.abs(2 * lig - 1)) * sat;
                const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
                const m = lig - c / 2;
                let r = 0;
                let g = 0;
                let b = 0;
                if (hue < 60) {
                    r = c;
                    g = x;
                } else if (hue < 120) {
                    r = x;
                    g = c;
                } else if (hue < 180) {
                    g = c;
                    b = x;
                } else if (hue < 240) {
                    g = x;
                    b = c;
                } else if (hue < 300) {
                    r = x;
                    b = c;
                } else {
                    r = c;
                    b = x;
                }
                return {
                    r: Math.round((r + m) * 255),
                    g: Math.round((g + m) * 255),
                    b: Math.round((b + m) * 255),
                };
            };

            const hslToHex = (h, s, l) => {
                const rgb = hslToRgb(h, s, l);
                return '#' + hexPart(limit(rgb.r, 0, 255)) + hexPart(limit(rgb.g, 0, 255)) + hexPart(limit(rgb.b, 0, 255));
            };

            const isLightColor = (hex) => {
                const value = hex.replace('#', '');
                const r = parseInt(value.slice(0, 2), 16);
                const g = parseInt(value.slice(2, 4), 16);
                const b = parseInt(value.slice(4, 6), 16);
                return (0.299 * r + 0.587 * g + 0.114 * b) >= 128;
            };

            const schemeHues = (h) => {
                if (scheme === 'mono') {
                    return [h];
                }
                if (scheme === 'contrast') {
                    return [h, (h + 180) % 360];
                }
                if (scheme === 'triad') {
                    return [h, (h + 120) % 360, (h + 240) % 360];
                }
                return [h, (h + 90) % 360, (h + 180) % 360, (h + 270) % 360];
            };

            const schemeColors = (h, s, l) => {
                if (scheme === 'mono') {
                    return [30, 45, 60, 75, 88].map(level => hslToHex(h, s, level));
                }
                if (scheme === 'contrast') {
                    const other = (h + 180) % 360;
                    const second = l < 50 ? Math.min(85, l + 20) : Math.max(15, l - 20);
                    return [hslToHex(h, s, l), hslToHex(other, s, l), hslToHex(h, s, second), hslToHex(other, s, second)];
                }
                if (scheme === 'triad') {
                    return [hslToHex(h, s, l), hslToHex((h + 120) % 360, s, l), hslToHex((h + 240) % 360, s, l)];
                }
                return [hslToHex(h, s, l), hslToHex((h + 90) % 360, s, l), hslToHex((h + 180) % 360, s, l), hslToHex((h + 270) % 360, s, l)];
            };

            const drawWheel = () => {
                const size = wheel.width;
                const c = size / 2;
                const radius = c - 2;
                const image = wheelCtx.createImageData(size, size);
                const data = image.data;
                for (let y = 0; y < size; y++) {
                    for (let x = 0; x < size; x++) {
                        const dx = x - c;
                        const dy = y - c;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        const index = (y * size + x) * 4;
                        if (dist <= radius) {
                            const hue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
                            const sat = (dist / radius) * 100;
                            const rgb = hslToRgb(hue, sat, baseLight);
                            data[index] = rgb.r;
                            data[index + 1] = rgb.g;
                            data[index + 2] = rgb.b;
                            data[index + 3] = 255;
                        } else {
                            data[index + 3] = 0;
                        }
                    }
                }
                wheelImage = image;
                wheelCtx.putImageData(image, 0, 0);
            };

            const drawMarkers = () => {
                if (!wheelImage) {
                    return;
                }
                wheelCtx.putImageData(wheelImage, 0, 0);
                const size = wheel.width;
                const c = size / 2;
                const radius = c - 2;
                const hues = schemeHues(baseHue);
                hues.forEach((hue, index) => {
                    const angle = hue * Math.PI / 180;
                    const x = c + Math.cos(angle) * (baseSat / 100) * radius;
                    const y = c + Math.sin(angle) * (baseSat / 100) * radius;
                    wheelCtx.beginPath();
                    wheelCtx.arc(x, y, index === 0 ? 10 : 7, 0, Math.PI * 2);
                    wheelCtx.fillStyle = hslToHex(hue, baseSat, baseLight);
                    wheelCtx.fill();
                    wheelCtx.lineWidth = index === 0 ? 3 : 2;
                    wheelCtx.strokeStyle = '#ffffff';
                    wheelCtx.stroke();
                });
            };

            const updateColorPage = () => {
                const mainColor = hslToHex(baseHue, baseSat, baseLight);
                if (mainHex) {
                    mainHex.textContent = mainColor.toUpperCase();
                }
                if (mainSwatch) {
                    mainSwatch.style.backgroundColor = mainColor;
                }

                if (lightnessEl) {
                    lightnessEl.style.background = 'linear-gradient(to right, hsl(' + baseHue + ', ' + baseSat + '%, 0%), hsl(' + baseHue + ', ' + baseSat + '%, 50%), hsl(' + baseHue + ', ' + baseSat + '%, 100%))';
                }
                if (lightnessMarker) {
                    lightnessMarker.style.left = baseLight + '%';
                    lightnessMarker.style.backgroundColor = mainColor;
                }

                currentPalette = schemeColors(baseHue, baseSat, baseLight);
                if (paletteEl) {
                    paletteEl.innerHTML = '';
                    currentPalette.forEach(color => {
                        const row = document.createElement('div');
                        row.className = 'color-palette-row';
                        row.style.backgroundColor = color;
                        const label = document.createElement('span');
                        label.className = 'color-palette-hex';
                        label.textContent = color.toUpperCase();
                        label.style.color = isLightColor(color) ? '#000000' : '#ffffff';
                        row.appendChild(label);
                        paletteEl.appendChild(row);
                    });
                }
                drawMarkers();
            };

            let targetHue = baseHue;
            let targetSat = baseSat;
            let animationTimer = null;
            let wheelDragging = false;

            const animateWheel = () => {
                const deltaHue = ((targetHue - baseHue + 540) % 360) - 180;
                const deltaSat = targetSat - baseSat;

                if (Math.abs(deltaHue) < 0.05 && Math.abs(deltaSat) < 0.05) {
                    baseHue = ((targetHue % 360) + 360) % 360;
                    baseSat = targetSat;
                    updateColorPage();
                    animationTimer = null;
                    return;
                }

                baseHue = (baseHue + deltaHue * 0.25 + 360) % 360;
                baseSat += deltaSat * 0.25;
                updateColorPage();
                animationTimer = setTimeout(animateWheel, 16);
            };

            const startWheelAnimation = () => {
                if (animationTimer === null) {
                    animationTimer = setTimeout(animateWheel, 16);
                }
            };

            const setWheelTargetFromEvent = (event) => {
                const rect = wheel.getBoundingClientRect();
                const x = (event.clientX - rect.left) * (wheel.width / rect.width);
                const y = (event.clientY - rect.top) * (wheel.height / rect.height);
                const size = wheel.width;
                const c = size / 2;
                const radius = c - 2;
                const dx = x - c;
                const dy = y - c;
                const dist = Math.sqrt(dx * dx + dy * dy);
                targetHue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
                targetSat = Math.min(100, (dist / radius) * 100);
                startWheelAnimation();
            };

            const endWheelDrag = (event) => {
                wheelDragging = false;
                if (event && wheel.hasPointerCapture && wheel.hasPointerCapture(event.pointerId)) {
                    wheel.releasePointerCapture(event.pointerId);
                }
            };

            wheel.addEventListener('pointerdown', (event) => {
                event.preventDefault();
                wheelDragging = true;
                if (wheel.setPointerCapture) {
                    try {
                        wheel.setPointerCapture(event.pointerId);
                    } catch (error) {
                        /* пусто */
                    }
                }
                setWheelTargetFromEvent(event);
            });

            wheel.addEventListener('pointermove', (event) => {
                if (wheelDragging) {
                    setWheelTargetFromEvent(event);
                }
            });

            wheel.addEventListener('pointerup', endWheelDrag);
            wheel.addEventListener('pointercancel', endWheelDrag);

            window.addEventListener('pointerup', () => {
                wheelDragging = false;
            });

            wheel.addEventListener('click', (event) => {
                setWheelTargetFromEvent(event);
            });

            if (schemesEl) {
                schemesEl.addEventListener('click', (event) => {
                    const schemeBtn = event.target.closest('.color-scheme-btn');
                    if (!schemeBtn) {
                        return;
                    }
                    scheme = schemeBtn.dataset.scheme;
                    Array.from(schemesEl.querySelectorAll('.color-scheme-btn')).forEach(btn => {
                        btn.classList.toggle('active', btn === schemeBtn);
                    });
                    updateColorPage();
                });
            }

            if (copyBtn) {
                copyBtn.addEventListener('click', async () => {
                    const text = currentPalette.map(color => color.toUpperCase()).join(', ');
                    const copied = await copyText(text);
                    if (!copied) {
                        return;
                    }
                    copyBtn.textContent = 'Скопировано';
                    clearTimeout(copyBtn._copyTimer);
                    copyBtn._copyTimer = setTimeout(() => {
                        copyBtn.textContent = 'Скопировать палитру';
                    }, 1200);
                });
            }

            if (paletteEl) {
                paletteEl.addEventListener('click', async (event) => {
                    const label = event.target.closest('.color-palette-hex');
                    if (!label) {
                        return;
                    }
                    const hex = label.dataset.hex || label.textContent.trim();
                    if (!hex) {
                        return;
                    }
                    const copied = await copyText(hex);
                    if (!copied) {
                        return;
                    }
                    label.dataset.hex = hex;
                    label.textContent = 'Скопировано';
                    clearTimeout(label._copyTimer);
                    label._copyTimer = setTimeout(() => {
                        label.textContent = hex;
                    }, 1200);
                });
            }

            const setLightnessFromEvent = (event) => {
                if (!lightnessEl) {
                    return;
                }
                const rect = lightnessEl.getBoundingClientRect();
                const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
                baseLight = Math.round(ratio * 100);
                updateColorPage();
            };

            if (lightnessEl) {
                lightnessEl.addEventListener('click', setLightnessFromEvent);
                lightnessEl.addEventListener('pointerdown', (event) => {
                    if (lightnessEl.setPointerCapture) {
                        try {
                            lightnessEl.setPointerCapture(event.pointerId);
                        } catch (error) {
                            /* пусто */
                        }
                    }
                    setLightnessFromEvent(event);
                });
                lightnessEl.addEventListener('pointermove', (event) => {
                    if (event.buttons === 1) {
                        setLightnessFromEvent(event);
                    }
                });
            }

            drawWheel();
            updateColorPage();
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
