<?php
/**
 * Forever Bien-Être - Stripe Checkout Session API
 *
 * Ce fichier crée une session de paiement Stripe Checkout
 * Version: 2.0.0 - Production avec vrais paiements test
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

// Configuration Stripe - Charger depuis config.php ou variable d'environnement
// IMPORTANT: Créer un fichier config.php avec: define('STRIPE_SECRET_KEY', 'sk_test_...');
if (file_exists(__DIR__ . '/config.php')) {
    require_once __DIR__ . '/config.php';
} elseif (getenv('STRIPE_SECRET_KEY')) {
    define('STRIPE_SECRET_KEY', getenv('STRIPE_SECRET_KEY'));
} else {
    // Clé par défaut pour développement local (remplacer en production)
    define('STRIPE_SECRET_KEY', 'YOUR_STRIPE_SECRET_KEY');
}

// Charger la bibliothèque Stripe (téléchargée manuellement)
require_once __DIR__ . '/../vendor/stripe-php/init.php';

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

    // Initialiser Stripe
    \Stripe\Stripe::setApiKey(STRIPE_SECRET_KEY);

    // Créer la session Checkout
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

} catch (\Stripe\Exception\ApiErrorException $e) {
    http_response_code(400);
    echo json_encode([
        'error' => $e->getMessage(),
        'type' => 'stripe_error'
    ]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'error' => $e->getMessage()
    ]);
}
