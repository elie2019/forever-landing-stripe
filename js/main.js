/**
 * Forever Bien-Être Landing Page
 * Main JavaScript - Stripe Integration & Interactions
 * Version: 2.0.0 - Avec mode démo fonctionnel
 */

// ===================================
// Configuration
// ===================================

const CONFIG = {
    // Mode démo (true = pas de vraie transaction Stripe)
    demoMode: true,

    // Stripe - Remplacer par vos clés pour activer les vrais paiements
    stripe: {
        // Clé publique de test Stripe (remplacer par la vôtre)
        publicKey: 'pk_test_51XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        // En production: 'pk_live_VOTRE_CLE_LIVE'
    },

    // Produit
    product: {
        name: 'Pack Découverte Bien-Être',
        price: 59.00,
        originalPrice: 89.00,
        currency: 'EUR',
        // ID du prix Stripe (créer dans le dashboard Stripe)
        priceId: 'price_XXXXXXXXXXXXXXXX'
    },

    // API endpoints
    api: {
        createCheckoutSession: 'api/create-checkout-session.php'
    },

    // URLs (auto-détectées)
    urls: {
        base: '',
        success: '',
        cancel: ''
    }
};

// Auto-détecter les URLs
(function initURLs() {
    const currentPath = window.location.pathname;
    const basePath = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
    CONFIG.urls.base = window.location.origin + basePath;
    CONFIG.urls.success = CONFIG.urls.base + 'success.html';
    CONFIG.urls.cancel = CONFIG.urls.base + 'cancel.html';
})();

// ===================================
// Stripe Initialization
// ===================================

let stripe = null;
let stripeInitialized = false;

document.addEventListener('DOMContentLoaded', function() {
    // Initialiser Stripe seulement si pas en mode démo
    if (!CONFIG.demoMode && CONFIG.stripe.publicKey && !CONFIG.stripe.publicKey.includes('XXXX')) {
        try {
            if (typeof Stripe !== 'undefined') {
                stripe = Stripe(CONFIG.stripe.publicKey);
                stripeInitialized = true;
                console.log('✅ Stripe initialisé avec succès');
            }
        } catch (error) {
            console.warn('⚠️ Stripe non initialisé:', error.message);
        }
    } else {
        console.log('ℹ️ Mode démo actif - Stripe non requis');
    }

    // Initialiser les composants
    initScrollEffects();
    initFAQ();
    initQuantitySelector();
    initUrgencyCounter();
    initDemoModal();
});

// ===================================
// Demo Modal
// ===================================

function initDemoModal() {
    // Créer le modal de démo
    const modalHTML = `
    <div id="demo-modal" class="demo-modal" style="display: none;">
        <div class="demo-modal-overlay"></div>
        <div class="demo-modal-content">
            <button class="demo-modal-close" onclick="closeDemoModal()">&times;</button>
            <div class="demo-modal-icon">🛒</div>
            <h3>Simulation de Paiement</h3>
            <div class="demo-modal-details">
                <div class="demo-item">
                    <span>Produit</span>
                    <span id="demo-product-name">Pack Découverte Bien-Être</span>
                </div>
                <div class="demo-item">
                    <span>Quantité</span>
                    <span id="demo-quantity">1</span>
                </div>
                <div class="demo-item">
                    <span>Prix unitaire</span>
                    <span>59,00 €</span>
                </div>
                <div class="demo-item demo-total">
                    <span>Total</span>
                    <span id="demo-total">59,00 €</span>
                </div>
            </div>
            <div class="demo-modal-info">
                <p>🔒 Ceci est une <strong>démonstration</strong>.</p>
                <p>Pour activer les vrais paiements Stripe, configurez vos clés API dans <code>js/main.js</code></p>
            </div>
            <div class="demo-modal-actions">
                <button class="btn btn-primary" onclick="simulatePayment()">
                    Simuler le paiement
                </button>
                <button class="btn btn-secondary" onclick="closeDemoModal()">
                    Annuler
                </button>
            </div>
        </div>
    </div>
    `;

    // Styles du modal
    const modalStyles = `
    <style>
    .demo-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
    }
    .demo-modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.6);
        backdrop-filter: blur(4px);
    }
    .demo-modal-content {
        position: relative;
        background: white;
        border-radius: 16px;
        padding: 2rem;
        max-width: 420px;
        width: 100%;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        animation: modalIn 0.3s ease;
    }
    @keyframes modalIn {
        from { opacity: 0; transform: scale(0.9) translateY(20px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .demo-modal-close {
        position: absolute;
        top: 1rem;
        right: 1rem;
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        color: #8B8680;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s;
    }
    .demo-modal-close:hover {
        background: #f5f3f0;
        color: #1a1918;
    }
    .demo-modal-icon {
        text-align: center;
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    .demo-modal-content h3 {
        text-align: center;
        font-size: 1.5rem;
        margin-bottom: 1.5rem;
        color: #1a1918;
    }
    .demo-modal-details {
        background: #f5f3f0;
        border-radius: 12px;
        padding: 1rem;
        margin-bottom: 1rem;
    }
    .demo-item {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
        border-bottom: 1px solid #e8e4df;
        font-size: 0.95rem;
    }
    .demo-item:last-child {
        border-bottom: none;
    }
    .demo-item.demo-total {
        font-weight: 600;
        font-size: 1.1rem;
        color: #2D8B7A;
        padding-top: 0.75rem;
        margin-top: 0.25rem;
        border-top: 2px solid #2D8B7A;
        border-bottom: none;
    }
    .demo-modal-info {
        background: #E8F4F1;
        border-radius: 8px;
        padding: 1rem;
        margin-bottom: 1.5rem;
        text-align: center;
    }
    .demo-modal-info p {
        margin: 0.25rem 0;
        font-size: 0.85rem;
        color: #4A4744;
    }
    .demo-modal-info code {
        background: #2D8B7A;
        color: white;
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 0.8rem;
    }
    .demo-modal-actions {
        display: flex;
        gap: 1rem;
    }
    .demo-modal-actions .btn {
        flex: 1;
        padding: 0.875rem 1rem;
    }
    .btn-secondary {
        background: transparent;
        border: 2px solid #e8e4df;
        color: #4A4744;
    }
    .btn-secondary:hover {
        background: #f5f3f0;
        border-color: #d1ccc5;
    }
    </style>
    `;

    document.body.insertAdjacentHTML('beforeend', modalStyles + modalHTML);
}

function openDemoModal(quantity, total) {
    const modal = document.getElementById('demo-modal');
    document.getElementById('demo-quantity').textContent = quantity;
    document.getElementById('demo-total').textContent = total.toFixed(2).replace('.', ',') + ' €';
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeDemoModal() {
    const modal = document.getElementById('demo-modal');
    modal.style.display = 'none';
    document.body.style.overflow = '';
}

function simulatePayment() {
    closeDemoModal();
    // Rediriger vers la page de succès
    window.location.href = CONFIG.urls.success;
}

// ===================================
// Checkout Functions
// ===================================

async function initiateCheckout() {
    const button = document.getElementById('checkout-button');
    const buttonText = button.querySelector('.btn-text');
    const buttonLoader = button.querySelector('.btn-loader');
    const quantity = parseInt(document.getElementById('quantity').value) || 1;
    const total = quantity * CONFIG.product.price;

    // État de chargement
    button.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-flex';

    // Petit délai pour l'effet visuel
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
        // Mode démo : afficher le modal de simulation
        if (CONFIG.demoMode || !stripeInitialized) {
            openDemoModal(quantity, total);
            return;
        }

        // Mode production : utiliser Stripe Checkout
        const response = await fetch(CONFIG.api.createCheckoutSession, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                priceId: CONFIG.product.priceId,
                quantity: quantity,
                successUrl: CONFIG.urls.success + '?session_id={CHECKOUT_SESSION_ID}',
                cancelUrl: CONFIG.urls.cancel
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Erreur lors de la création de la session');
        }

        const session = await response.json();

        // Vérifier si c'est une réponse de démo
        if (session.demo) {
            openDemoModal(quantity, total);
            return;
        }

        // Rediriger vers Stripe Checkout
        const result = await stripe.redirectToCheckout({
            sessionId: session.id
        });

        if (result.error) {
            throw new Error(result.error.message);
        }

    } catch (error) {
        console.error('Erreur checkout:', error);

        // En cas d'erreur, afficher le modal de démo
        openDemoModal(quantity, total);

    } finally {
        // Restaurer le bouton
        button.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
}

// ===================================
// Quantity Selector
// ===================================

function updateQuantity(change) {
    const input = document.getElementById('quantity');
    const totalPrice = document.getElementById('total-price');

    if (!input || !totalPrice) return;

    let value = parseInt(input.value) + change;

    // Limites
    value = Math.max(1, Math.min(10, value));

    input.value = value;

    // Mettre à jour le prix total avec animation
    const total = (value * CONFIG.product.price).toFixed(2);
    totalPrice.style.transform = 'scale(1.1)';
    totalPrice.textContent = total.replace('.', ',') + ' €';

    setTimeout(() => {
        totalPrice.style.transform = 'scale(1)';
    }, 150);
}

function initQuantitySelector() {
    const input = document.getElementById('quantity');
    if (input) {
        input.addEventListener('change', function() {
            let value = parseInt(this.value) || 1;
            value = Math.max(1, Math.min(10, value));
            this.value = value;
            updateQuantity(0);
        });
    }

    // Ajouter transition au prix
    const totalPrice = document.getElementById('total-price');
    if (totalPrice) {
        totalPrice.style.transition = 'transform 0.15s ease';
    }
}

// ===================================
// FAQ Accordion
// ===================================

function toggleFaq(button) {
    const item = button.parentElement;
    const isActive = item.classList.contains('active');

    // Fermer tous les autres
    document.querySelectorAll('.faq-item').forEach(faq => {
        faq.classList.remove('active');
    });

    // Toggle l'item actuel
    if (!isActive) {
        item.classList.add('active');
    }
}

function initFAQ() {
    // Ouvrir le premier FAQ par défaut
    const firstFaq = document.querySelector('.faq-item');
    if (firstFaq) {
        firstFaq.classList.add('active');
    }
}

// ===================================
// Scroll Effects
// ===================================

function initScrollEffects() {
    // Navbar background on scroll
    const navbar = document.querySelector('.navbar');

    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
            } else {
                navbar.style.boxShadow = 'none';
            }
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offset = 80; // Navbar height
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.product-item, .testimonial-card, .stat-card, .benefits-list li').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Add CSS for animation
    const style = document.createElement('style');
    style.textContent = `
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(style);
}

// ===================================
// Urgency Counter
// ===================================

function initUrgencyCounter() {
    const stockCount = document.getElementById('stock-count');
    if (!stockCount) return;

    // Simuler une diminution du stock
    let stock = parseInt(stockCount.textContent) || 23;

    setInterval(() => {
        if (Math.random() > 0.7 && stock > 5) {
            stock--;
            stockCount.textContent = stock;

            // Animation
            stockCount.style.transform = 'scale(1.2)';
            stockCount.style.color = '#E74C3C';
            setTimeout(() => {
                stockCount.style.transform = 'scale(1)';
                stockCount.style.color = '';
            }, 300);
        }
    }, 30000); // Toutes les 30 secondes
}

// ===================================
// Analytics & Tracking (Optional)
// ===================================

function trackEvent(eventName, eventParams = {}) {
    // Google Analytics 4
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, eventParams);
    }

    // Facebook Pixel
    if (typeof fbq !== 'undefined') {
        fbq('track', eventName, eventParams);
    }

    console.log('📊 Event tracked:', eventName, eventParams);
}

// Track button clicks
document.addEventListener('DOMContentLoaded', () => {
    // Track CTA clicks
    document.querySelectorAll('.btn-primary').forEach(btn => {
        btn.addEventListener('click', () => {
            trackEvent('cta_click', {
                button_text: btn.textContent.trim(),
                page_section: btn.closest('section')?.id || 'unknown'
            });
        });
    });

    // Track scroll depth
    let maxScroll = 0;
    window.addEventListener('scroll', () => {
        const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
        if (scrollPercent > maxScroll && scrollPercent % 25 === 0) {
            maxScroll = scrollPercent;
            trackEvent('scroll_depth', { percent: scrollPercent });
        }
    });
});

// ===================================
// Utility Functions
// ===================================

function formatPrice(amount, currency = 'EUR') {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency
    }).format(amount);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===================================
// Export for external use
// ===================================

window.ForeverLanding = {
    initiateCheckout,
    updateQuantity,
    toggleFaq,
    trackEvent,
    openDemoModal,
    closeDemoModal,
    simulatePayment,
    CONFIG
};

// Log de démarrage
console.log('🌿 Forever Bien-Être Landing Page v2.0.0');
console.log('📍 Base URL:', CONFIG.urls.base);
console.log('🎭 Mode démo:', CONFIG.demoMode ? 'Actif' : 'Inactif');
