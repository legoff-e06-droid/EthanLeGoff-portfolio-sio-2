// 1. DÉCLARATION DES VARIABLES GLOBALES ET CONFIGURATION

// Éléments du DOM et Navigation
const body = document.body;
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
const menuToggleBtn = document.querySelector('.menu-toggle');
const currentYearSpan = document.getElementById('year');

// Éléments pour la Modale
const legalModal = document.getElementById('legal-modal');
const openLegalModalBtn = document.getElementById('open-legal-modal');
const closeLegalModalBtn = document.getElementById('close-legal-modal');

// Variables Canvas
const canvas = document.getElementById('animated-background');
const ctx = canvas.getContext("2d");
let mouse = { x: null, y: null };
const particles = [];

const POINTS = 90;
const MAX_DISTANCE_SQ = 150 * 150;
const MOUSE_RADIUS_SQ = 220 * 220;
const PARTICLE_SIZE = 1.25;

let primaryColorRgb = "255, 255, 255"; 


// 2. GESTION DU THÈME ET DE LA COULEUR DU CANVAS

/** Lit --primary du CSS et la convertit en RGB string. */
function getPrimaryColor() {
    const tempElement = document.createElement('div');
    tempElement.style.color = 'var(--primary, #f5f5f5)'; 
    document.body.appendChild(tempElement);
    
    const color = window.getComputedStyle(tempElement).color;
    document.body.removeChild(tempElement);
    
    if (color.startsWith('rgb')) {
        primaryColorRgb = color.substring(4, color.length - 1).split(', ').slice(0, 3).join(', ');
    } else {
        primaryColorRgb = "255, 255, 255";
    }
}

/** Charge le thème depuis localStorage. */
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'light-mode') {
        body.classList.add('light-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        body.classList.remove('light-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
    // Met à jour la couleur du canvas
    getPrimaryColor();
}

/** Bascule le thème et enregistre la préférence. */
function toggleTheme() {
    const isLightMode = body.classList.toggle('light-mode');
    
    if (isLightMode) {
        localStorage.setItem('theme', 'light-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        localStorage.setItem('theme', 'dark-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
    // Met à jour la couleur du canvas
    getPrimaryColor();
}

themeToggleBtn.addEventListener('click', toggleTheme);


// 3. GESTION DE LA NAVIGATION

/** Bascule la visibilité de l'overlay mobile. */
function toggleMobileMenu() {
    const isOpen = mobileMenuOverlay.classList.toggle('is-open');
    menuToggleBtn.classList.toggle('is-active', isOpen);
    menuToggleBtn.setAttribute('aria-expanded', isOpen);
    body.classList.toggle('no-scroll', isOpen);
}

menuToggleBtn.addEventListener('click', toggleMobileMenu);

// Ferme le menu après un clic sur un lien
mobileMenuOverlay.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        if (mobileMenuOverlay.classList.contains('is-open')) {
            toggleMobileMenu();
        }
    });
});


// Logique pour la modale des Mentions Légales
if (legalModal && openLegalModalBtn && closeLegalModalBtn) {
    openLegalModalBtn.addEventListener('click', () => {
        legalModal.showModal();
        body.classList.add('no-scroll');
    });

    closeLegalModalBtn.addEventListener('click', () => {
        legalModal.close();
        body.classList.remove('no-scroll');
    });

    // Fermer la modale si l'utilisateur clique sur la toile de fond (backdrop)
    legalModal.addEventListener('click', (event) => {
        if (event.target === legalModal) {
            legalModal.close();
            body.classList.remove('no-scroll');
        }
    });
}


// 4. FOND ANIMÉ CANVAS

/** Redimensionne le canvas et réinitialise les particules. */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
}
window.addEventListener("resize", resizeCanvas);

/** Initialisation des particules */
function initParticles() {
    particles.length = 0;
    for (let i = 0; i < POINTS; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            size: PARTICLE_SIZE 
        });
    }
}

// Interaction souris
window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});
window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
});

/** Boucle d'animation principale. */
function drawNetwork() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p1 of particles) {
        let { x, y, vx, vy } = p1;

        // Mouvement et rebonds
        x += vx;
        y += vy;
        if (x < 0 || x > canvas.width) p1.vx *= -1;
        if (y < 0 || y > canvas.height) p1.vy *= -1;
        p1.x = x;
        p1.y = y;

        // Dessiner les points
        ctx.fillStyle = `rgba(${primaryColorRgb}, 0.8)`;
        ctx.beginPath();
        ctx.arc(x, y, p1.size, 0, Math.PI * 2);
        ctx.fill();

        // Connexion à la souris
        if (mouse.x !== null) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < MOUSE_RADIUS_SQ) {
                const dist = Math.sqrt(distSq); 
                ctx.strokeStyle = `rgba(${primaryColorRgb}, ${1 - dist / Math.sqrt(MOUSE_RADIUS_SQ)})`;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
        }
    }

    // Connecter les points entre eux
    for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < MAX_DISTANCE_SQ) {
                const dist = Math.sqrt(distSq); 
                ctx.strokeStyle = `rgba(${primaryColorRgb}, ${1 - dist / Math.sqrt(MAX_DISTANCE_SQ)})`;
                ctx.lineWidth = 0.6;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(drawNetwork);
}

// 5. INITIALISATION
window.onload = function() {
    loadTheme();
    currentYearSpan.textContent = new Date().getFullYear();
    resizeCanvas();
    drawNetwork();
}