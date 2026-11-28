<?php
// Demande de prix -> contact@davidzhornski.fr (fonctionne chez OVH avec mail()).
header('Content-Type: application/json; charset=utf-8');
$d = json_decode(file_get_contents('php://input'), true);
if (!$d || !empty($d['site'])) { echo json_encode(['ok'=>false]); exit; }
$clean = fn($s) => trim(str_replace(["\r","\n"], ' ', strip_tags((string)$s)));
$nom = $clean($d['nom'] ?? ''); $email = filter_var($d['email'] ?? '', FILTER_VALIDATE_EMAIL);
if (!$nom || !$email) { echo json_encode(['ok'=>false]); exit; }
$oeuvre = $clean($d['oeuvre'] ?? ''); $tel = $clean($d['tel'] ?? '');
$msg = strip_tags((string)($d['message'] ?? ''));
$to = 'contact@davidzhornski.fr';
$subject = '=?UTF-8?B?'.base64_encode('Demande de prix — '.$oeuvre).'?=';
$body = "Œuvre : $oeuvre\nNom : $nom\nCourriel : $email\nTéléphone : $tel\n\n$msg\n";
$headers = "From: Site Révélations argentiques <$to>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8\r\n";
echo json_encode(['ok' => @mail($to, $subject, $body, $headers)]);
