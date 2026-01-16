# Forever Bien-Etre Landing Page

Landing page e-commerce avec integration Stripe Checkout.

## Caracteristiques

- Design premium responsive
- Integration Stripe Checkout
- Mode demo fonctionnel (sans cles API)
- Auto-detection des URLs
- Modal de simulation pour tests
- Pages success/cancel incluses

## Configuration

### Mode Demo (par defaut)

Le mode demo est actif par defaut. Cliquer sur "Payer" affiche un modal de simulation.

### Mode Production

1. Modifier `js/main.js`:
```javascript
const CONFIG = {
    demoMode: false,  // Changer en false
    stripe: {
        publicKey: 'pk_live_VOTRE_CLE_PUBLIQUE'
    },
    product: {
        priceId: 'price_VOTRE_PRICE_ID'
    }
};
```

2. Modifier `api/create-checkout-session.php`:
```php
define('STRIPE_SECRET_KEY', 'sk_live_VOTRE_CLE_SECRETE');
```

3. Installer Stripe PHP SDK:
```bash
composer require stripe/stripe-php
```

## Structure

```
forever-landing-stripe/
├── index.html          # Landing page principale
├── success.html        # Page de confirmation
├── cancel.html         # Page d'annulation
├── css/
│   └── style.css       # Styles premium
├── js/
│   └── main.js         # Logique Stripe + interactions
└── api/
    └── create-checkout-session.php  # Backend Stripe
```

## URLs de Test

- Local: `http://localhost/foreverbienetre/wp-content/themes/forever-landing-stripe/`
- Les URLs success/cancel sont auto-detectees

## Regles Critiques (expert_checkout)

1. **Mode Demo par defaut** - Toujours actif sans cles valides
2. **Validation des cles** - Verifier avant d'initialiser Stripe
3. **Auto-detection URLs** - Ne jamais hardcoder les chemins
4. **Fallback erreur** - Modal demo en cas d'erreur

## Licence

Forever Bien-Etre - 2026
