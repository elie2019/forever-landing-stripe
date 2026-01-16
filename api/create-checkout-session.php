<?php
/**
 * Forever Bien-Être - Stripe Checkout Session API
 *
 * Ce fichier crée une session de paiement Stripe Checkout
 *
 * CONFIGURATION REQUISE:
 * 1. Installer Stripe PHP SDK: composer require stripe/stripe-php
 * 2. Ou télécharger depuis: https://github.com/stripe/stripe-php
 * 3. Remplacer STRIPE_SECRET_KEY par votre clé secrète Stripe
 */

// Headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

// Configuration Stripe
// ⚠️ IMPORTANT: Remplacer par votre clé secrète Stripe
define('STRIPE_SECRET_KEY', 'sk_test_VOTRE_CLE_SECRETE_STRIPE');

// Charger la bibliothèque Stripe
// Option 1: Via Composer (recommandé)
// require_once '../vendor/autoload.php';

// Option 2: Inclure manuellement
// require_once '../stripe-php/init.php';

// Pour la démo, on simule la réponse
// En production, décommenter le code Stripe ci-dessous

try {
    // Récupérer les données de la requête
    $input = json_decode(file_get_contents('php://input'), true);

    $priceId = $input['priceId'] ?? null;
    $quantity = intval($input['quantity'] ?? 1);
    $successUrl = $input['successUrl'] ?? '';
    $cancelUrl = $input['cancelUrl'] ?? '';

    // Validation
    if (!$priceId || $quantity < 1) {
        throw new Exception('Paramètres invalides');
    }

    /*
    // ========================================
    // CODE STRIPE PRODUCTION
    // Décommenter après avoir installé la lib
    // ========================================

    \Stripe\Stripe::setApiKey(STRIPE_SECRET_KEY);

    $session = \Stripe\Checkout\Session::create([
        'payment_method_types' => ['card'],
        'line_items' => [[
            'price' => $priceId,
            'quantity' => $quantity,
        ]],
        'mode' => 'payment',
        'success_url' => $successUrl . '?session_id={CHECKOUT_SESSION_ID}',
        'cancel_url' => $cancelUrl,
        'shipping_address_collection' => [
            'allowed_countries' => ['FR', 'BE', 'CH', 'LU', 'MC'],
        ],
        'billing_address_collection' => 'required',
        'locale' => 'fr',
        'metadata' => [
            'product' => 'Pack Découverte Bien-Être',
            'quantity' => $quantity
        ]
    ]);

    echo json_encode(['id' => $session->id]);
    */

    // ========================================
    // RÉPONSE DE DÉMONSTRATION
    // À remplacer par le code Stripe ci-dessus
    // ========================================

    // Simuler un ID de session pour la démo
    $demoSessionId = 'cs_demo_' . bin2hex(random_bytes(16));

    echo json_encode([
        'id' => $demoSessionId,
        'demo' => true,
        'message' => 'Mode démo - Configurez votre clé Stripe pour activer les paiements réels',
        'data' => [
            'priceId' => $priceId,
            'quantity' => $quantity,
            'total' => $quantity * 59.00
        ]
    ]);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'error' => $e->getMessage()
    ]);
}
