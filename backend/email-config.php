<?php
// Manual PHPMailer include
require __DIR__ . '/../PHPMailer/src/Exception.php';
require __DIR__ . '/../PHPMailer/src/PHPMailer.php';
require __DIR__ . '/../PHPMailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;


function sendEmail($toEmail, $toName, $subject, $htmlBody) {
    $mail = new PHPMailer(true);
    
    try {
        // SMTP Settings
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'kvdvv20@gmail.com';
        $mail->Password   = 'rqua jrzx kewd fbvq';
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;

        $mail->SMTPOptions = array(
        'ssl' => array(
        'verify_peer' => false,
        'verify_peer_name' => false,
        'allow_self_signed' => true
    )
);
        
        // Email Settings
        $mail->setFrom('hello@codedbyklaudia.co.uk', 'codedbyKlaudia');
        $mail->addAddress($toEmail, $toName);
        $mail->addReplyTo('hello@codedbyklaudia.co.uk', 'codedbyKlaudia');
        
        // Content
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $htmlBody;
        $mail->CharSet = 'UTF-8';
        
        $mail->send();
        error_log("Email sent successfully to: $toEmail");
        return true;
        
    } catch (Exception $e) {
        error_log("Email failed to: $toEmail - Error: {$mail->ErrorInfo}");
        return false;
    }
}
?>