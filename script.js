let backgroundCanvas, bgCtx, nodes, mouse;
let animationFrameId;

let currentCanvasNodeColor;
let currentCanvasLineColor;
let currentCanvasClearColor;
let currentAccentR, currentAccentG, currentAccentB;
let currentBgR, currentBgG, currentBgB;

function rgbaFromComponents(r, g, b, alpha) {
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('mobile-sidebar');
    const menuBtn = document.getElementById('menu-toggle');
    const closeBtn = document.getElementById('sidebar-close');
    const navlinks = document.querySelectorAll('.navlink, .desktop-nav .nav-item');
    const root = document.documentElement;
    const scrollProgressBar = document.getElementById('scroll-progress-bar');

    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    function hideSidebar() {
        sidebar.classList.remove('show');
        overlay.classList.remove('show');
        menuBtn.setAttribute('aria-expanded', 'false');
    }

    function showSidebar() {
        sidebar.classList.add('show');
        overlay.classList.add('show');
        menuBtn.setAttribute('aria-expanded', 'true');
    }

    menuBtn?.addEventListener('click', showSidebar);
    closeBtn?.addEventListener('click', hideSidebar);
    overlay.addEventListener('click', hideSidebar);
    navlinks.forEach(a => a.addEventListener('click', hideSidebar));

    function updateCanvasColors() {
        const computedStyle = getComputedStyle(root);

        currentAccentR = parseInt(computedStyle.getPropertyValue('--accent-rgb-r').trim());
        currentAccentG = parseInt(computedStyle.getPropertyValue('--accent-rgb-g').trim());
        currentAccentB = parseInt(computedStyle.getPropertyValue('--accent-rgb-b').trim());

        currentBgR = parseInt(computedStyle.getPropertyValue('--bg-rgb-r').trim());
        currentBgG = parseInt(computedStyle.getPropertyValue('--bg-rgb-g').trim());
        currentBgB = parseInt(computedStyle.getPropertyValue('--bg-rgb-b').trim());

        currentCanvasNodeColor = rgbaFromComponents(currentAccentR, currentAccentG, currentAccentB, 0.7);
        currentCanvasLineColor = rgbaFromComponents(currentAccentR, currentAccentG, currentAccentB, 0.2);
        currentCanvasClearColor = rgbaFromComponents(currentBgR, currentBgG, currentBgB, 0.08);
    }

    function updateScrollProgress() {
        if (!scrollProgressBar) return;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = document.documentElement.scrollTop;
        const progress = scrollHeight > 0 ? (scrolled / scrollHeight) * 100 : 0;
        scrollProgressBar.style.width = progress + '%';
    }

    window.addEventListener('scroll', updateScrollProgress);
    updateScrollProgress();

    (function () {
        const header = document.getElementById('main-header');
        let lastScrollY = window.scrollY;
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 70) {
                header.classList.add('hidden');
            } else {
                header.classList.remove('hidden');
            }
            lastScrollY = currentScrollY;
        });
    })();

    const typewriterElement = document.getElementById('typewriter');
    const words = ['intuitive UI', 'blazing-fast frontends', 'accessible web apps', 'robust digital products'];
    let wordIndex = 0;
    let charIndex = 0;
    let isForward = true;

    function type() {
        if (!typewriterElement) return;
        const currentWord = words[wordIndex];
        typewriterElement.textContent = currentWord.slice(0, charIndex);

        if (isForward) {
            charIndex++;
            if (charIndex > currentWord.length) {
                isForward = false;
                setTimeout(type, 1800);
                return;
            }
        } else {
            charIndex--;
            if (charIndex < 0) {
                isForward = true;
                wordIndex = (wordIndex + 1) % words.length;
                setTimeout(type, 600);
                return;
            }
        }
        setTimeout(type, 70);
    }

    type();

    const founderModal = document.getElementById('founder-modal');
    const modalImg = document.getElementById('modal-founder-img');
    const modalName = document.getElementById('modal-founder-name');
    const modalBio = document.getElementById('modal-founder-bio');
    const closeModalFounder = document.getElementById('close-modal-founder');

    const foundersData = {
        'vasudha': {
            img: 'images/vasudha.jpg',
            name: 'Vasudha Baddeli',
            bio: 'As a Founder, Vasudha is a seasoned leader with a strong focus on product design, user experience, and operational excellence. She is dedicated to creating innovative solutions and guiding projects from concept to completion with meticulous attention to detail, ensuring every project meets high standards of quality and user satisfaction.'
        },
        'jinu': {
            img: 'images/jinu.jpg',
            name: 'Jinu M Panicker',
            bio: 'Jinu is a co-founder and the technical lead of the team. She has a deep passion for building scalable, high-performance front-end architectures and leveraging modern JavaScript frameworks to deliver robust and efficient digital products. Her expertise drives the technical vision of the company, consistently pushing the boundaries of web development.'
        }
    };

    document.querySelectorAll('.flip-front img').forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevents the card from flipping if image is clicked
            console.log("Image click detected on laptop for:", e.target.alt); // Debug log
            const founderId = e.target.closest('.flip-card').dataset.founderId;
            const founder = foundersData[founderId];

            if (founder) {
                modalImg.src = founder.img;
                modalName.textContent = founder.name;
                modalBio.textContent = founder.bio;
                founderModal.classList.add('show');
                console.log("Modal display triggered for:", founder.name); // Debug log
                console.log("founderModal element:", founderModal); // Debug log
            } else {
                console.log("Founder data not found for ID:", founderId); // Debug log
            }
        });
    });

    closeModalFounder?.addEventListener('click', () => {
        founderModal.classList.remove('show');
        console.log("Modal closed."); // Debug log
    });

    founderModal?.addEventListener('click', (e) => {
        if (e.target === founderModal) { // Close if clicked on the overlay, not the content
            founderModal.classList.remove('show');
            console.log("Modal overlay clicked, closing."); // Debug log
        }
    });

    // Removed the problematic click listener for .flip-card that toggles 'flipped' class.
    // The card will now flip purely based on CSS :hover.
    document.querySelectorAll('.flip-card').forEach(card => {
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.classList.toggle('flipped');
                console.log("Card flipped by keydown."); // Debug log
            }
        });
    });

    const NODE_COUNT = 50;
    const NODE_RADIUS = 1.5;
    const NODE_SPEED = 0.2;
    const CONNECT_DISTANCE = 150;
    const MOUSE_REPEL_DISTANCE = 200;
    const MOUSE_REPEL_FORCE = 0.05;

    function initializeInteractiveBackground() {
        backgroundCanvas = document.getElementById('interactive-background');
        if (!backgroundCanvas) {
            console.error("Canvas element not found!");
            return;
        }

        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }

        bgCtx = backgroundCanvas.getContext('2d');
        let currentDPR = window.devicePixelRatio || 1;
        bgW = backgroundCanvas.offsetWidth;
        bgH = backgroundCanvas.offsetHeight;

        if (backgroundCanvas.width !== bgW * currentDPR || backgroundCanvas.height !== bgH * currentDPR || bgW === 0 || bgH === 0) {
             backgroundCanvas.width = bgW * currentDPR;
             backgroundCanvas.height = bgH * currentDPR;
             bgCtx.scale(currentDPR, currentDPR);
             nodes = [];
             for (let i = 0; i < NODE_COUNT; i++) {
                 nodes.push({
                     x: Math.random() * bgW,
                     y: Math.random() * bgH,
                     vx: (Math.random() - 0.5) * NODE_SPEED,
                     vy: (Math.random() - 0.5) * NODE_SPEED,
                     radius: NODE_RADIUS,
                 });
             }
        } else if (!nodes || nodes.length === 0) {
             nodes = [];
             for (let i = 0; i < NODE_COUNT; i++) {
                 nodes.push({
                     x: Math.random() * bgW,
                     y: Math.random() * bgH,
                     vx: (Math.random() - 0.5) * NODE_SPEED,
                     vy: (Math.random() - 0.5) * NODE_SPEED,
                     radius: NODE_RADIUS,
                 });
             }
        }

        mouse = { x: -9999, y: -9999 };

        backgroundCanvas.removeEventListener('mousemove', handleMouseMove);
        backgroundCanvas.addEventListener('mousemove', handleMouseMove);

        backgroundCanvas.removeEventListener('mouseleave', handleMouseLeave);
        backgroundCanvas.addEventListener('mouseleave', handleMouseLeave);

        window.removeEventListener('resize', initializeInteractiveBackground);
        window.addEventListener('resize', initializeInteractiveBackground);

        animationFrameId = requestAnimationFrame(drawInteractiveBackground);
    }

    function handleMouseMove(e) {
        const rect = backgroundCanvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    }

    function handleMouseLeave() {
        mouse.x = -9999;
        mouse.y = -9999;
    }

    function drawInteractiveBackground() {
        if (!bgCtx) {
            console.error("Canvas context not available!");
            return;
        }

        bgCtx.fillStyle = currentCanvasClearColor;
        bgCtx.fillRect(0, 0, bgW, bgH);

        for (let i = 0; i < nodes.length; i++) {
            const n1 = nodes[i];

            if (mouse.x > -1000) {
                const dx = mouse.x - n1.x;
                const dy = mouse.y - n1.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < MOUSE_REPEL_DISTANCE * MOUSE_REPEL_DISTANCE) {
                    const dist = Math.sqrt(distSq);
                    if (dist > 0) {
                        const force = MOUSE_REPEL_FORCE * ((MOUSE_REPEL_DISTANCE - dist) / MOUSE_REPEL_DISTANCE);
                        n1.vx -= (dx / dist) * force;
                        n1.vy -= (dy / dist) * force;
                    }
                }
            }

            n1.x += n1.vx;
            n1.y += n1.vy;

            if (n1.x < -n1.radius) n1.x = bgW + n1.radius;
            else if (n1.x > bgW + n1.radius) n1.x = -n1.radius;
            if (n1.y < -n1.radius) n1.y = bgH + n1.radius;
            else if (n1.y > bgH + n1.radius) n1.y = -n1.radius;

            bgCtx.beginPath();
            bgCtx.arc(n1.x, n1.y, n1.radius, 0, Math.PI * 2);
            bgCtx.fillStyle = currentCanvasNodeColor;
            bgCtx.fill();

            for (let j = i + 1; j < nodes.length; j++) {
                const n2 = nodes[j];
                const dx = n1.x - n2.x;
                const dy = n1.y - n2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CONNECT_DISTANCE) {
                    bgCtx.beginPath();
                    bgCtx.moveTo(n1.x, n1.y);
                    bgCtx.lineTo(n2.x, n2.y);
                    const lineAlpha = 0.8 * (1 - dist / CONNECT_DISTANCE);
                    bgCtx.strokeStyle = rgbaFromComponents(currentAccentR, currentAccentG, currentAccentB, lineAlpha);
                    bgCtx.lineWidth = 0.5;
                    bgCtx.stroke();
                }
            }
        }
        animationFrameId = requestAnimationFrame(drawInteractiveBackground);
    }

    updateCanvasColors();
    initializeInteractiveBackground();

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});
