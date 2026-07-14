<?php
// Enable error logging
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error_log.txt');

// CORS Headers
header('Access-Control-Allow-Origin: http://codedbyklaudia.co.uk');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

require_once 'email-config.php';

$response = [
    'success' => false,
    'message' => ''
];

try {
    // Get JSON input
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    // Validate input exists
    if (!$data || !isset($data['name']) || !isset($data['email']) || !isset($data['subject']) || !isset($data['message'])) {
        throw new Exception('Missing required fields');
    }

    // Get and sanitize input
    $name = trim($data['name']);
    $email = trim($data['email']);
    $subject = trim($data['subject']);
    $message = trim($data['message']);

    // Validate required fields
    if (empty($name)) {
        throw new Exception('Name is required');
    }
    if (empty($email)) {
        throw new Exception('Email is required');
    }
    if (empty($subject)) {
        throw new Exception('Subject is required');
    }
    if (empty($message)) {
        throw new Exception('Message is required');
    }

    // Validate lengths
    if (strlen($name) > 100) {
        throw new Exception('Name is too long (maximum 100 characters)');
    }
    if (strlen($subject) > 200) {
        throw new Exception('Subject is too long (maximum 200 characters)');
    }
    if (strlen($message) > 5000) {
        throw new Exception('Message is too long (maximum 5000 characters)');
    }

    // Validate email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Please enter a valid email address');
    }

    // Sanitize data
    $name = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
    $email = strtolower(filter_var($email, FILTER_SANITIZE_EMAIL));
    $subject = htmlspecialchars($subject, ENT_QUOTES, 'UTF-8');
    $message = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');

    // Send emails using your existing sendEmail function
    $emailToYou = sendNotificationEmail($name, $email, $subject, $message);
    $emailToUser = sendConfirmationEmail($email, $name, $subject, $message);

    if ($emailToYou && $emailToUser) {
        $response['success'] = true;
        $response['message'] = 'Message sent successfully! Check your email for confirmation.';
        
        // Log success
        error_log("New contact form submission from: $email ($name)");
        
        http_response_code(200);
    } else {
        throw new Exception('Failed to send email. Please try again or contact me directly at hello@codedbyklaudia.co.uk');
    }

} catch (Exception $e) {
    $response['success'] = false;
    $response['message'] = $e->getMessage();
    
    // Log error
    error_log('Contact form error: ' . $e->getMessage());
    
    http_response_code(500);
}

// Return JSON response
echo json_encode($response);
exit;

function sendNotificationEmail($name, $email, $subject, $message) {
    $emailSubject = "New Contact Form: " . $subject;
    
    $htmlBody = "
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset='UTF-8'>
        <style>
            body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
                line-height: 1.6;
                color: #3a3a3a;
                margin: 0;
                padding: 0;
                background-color: #F5EDE0;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background: white;
                border-radius: 20px;
                overflow: hidden;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            }
            .header {
                background: linear-gradient(135deg, #5C4033 0%, #8B7355 100%);
                font-family: Preahvihear, sans-serif;
                color: white;
                padding: 40px 30px;
                text-align: center;
            }
            .logo-text {
                font-family: 'Preahvihear', sans-serif;
                font-size: 1.2rem;
                font-weight: 400;
                letter-spacing: 0.05em;
                display: flex;
                flex-direction: column;
                gap: 0;
                line-height: 1;
                margin-bottom: 20px;
                align-items: center;
            }
            .logo-line {
                display: block;
                color: white;
            }
            .logo-line.flipped {
                transform: rotateX(180deg);
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: 800;
            }
            .content {
                padding: 40px 30px;
                background: #F5EDE0;
            }
            .field {
                margin-bottom: 24px;
            }
            .label {
                font-weight: bold;
                color: #5C4033;
                margin-bottom: 8px;
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            .value {
                background: white;
                padding: 15px;
                border-left: 4px solid #5C4033;
                border-radius: 8px;
                font-size: 16px;
            }
            .footer {
                padding: 30px;
                text-align: center;
                font-size: 14px;
                color: #5C4033;
                background: #F5EDE0;
            }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <div class='logo-text'>
                    <span class='logo-line flipped'>codedbyklaudia</span>
                    <span class='logo-line normal'>codedbyklaudia</span>
                </div>
                <h1>New Contact Form Submission</h1>
            </div>
            
            <div class='content'>
                <div class='field'>
                    <div class='label'>From:</div>
                    <div class='value'>" . htmlspecialchars($name) . "</div>
                </div>
                
                <div class='field'>
                    <div class='label'>Email:</div>
                    <div class='value'>" . htmlspecialchars($email) . "</div>
                </div>
                
                <div class='field'>
                    <div class='label'>Subject:</div>
                    <div class='value'>" . htmlspecialchars($subject) . "</div>
                </div>
                
                <div class='field'>
                    <div class='label'>Message:</div>
                    <div class='value'>" . nl2br(htmlspecialchars($message)) . "</div>
                </div>
            </div>
            
            <div class='footer'>
                <p><strong>Reply directly to " . htmlspecialchars($email) . " to respond</strong></p>
                <p style='margin-top: 15px; font-size: 12px; color: #999;'>
                    Sent from codedbyklaudia.co.uk contact form
                </p>
            </div>
        </div>
    </body>
    </html>
    ";
    
    // Use sendEmail function from email-config.php
    return sendEmail('hello@codedbyklaudia.co.uk', 'Klaudia', $emailSubject, $htmlBody);
}

/**
 * Send confirmation email to USER
 */
function sendConfirmationEmail($email, $name, $subject, $message) {
    $emailSubject = "Thanks for reaching out! - CodedByKlaudia";
    
    $htmlBody = "
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset='UTF-8'>
        <style>
            body {
                font-family: 'Lora', serif;
                line-height: 1.6;
                color: #5C4033;
                margin: 0;
                padding: 0;
                background-color: #F5EDE0;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background: white;
                border-radius: 20px;
                overflow: hidden;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            }
            .header {
                background: linear-gradient(135deg, #5C4033 0%, #8B7355 100%);
                color: white;
                padding: 40px 30px;
                text-align: center;
            }
            .logo-text {
                font-family: 'Preahvihear', sans-serif;
                font-size: 1.2rem;
                font-weight: 400;
                letter-spacing: 0.05em;
                display: flex;
                flex-direction: column;
                gap: 0;
                line-height: 1;
                margin-bottom: 20px;
                align-items: center;
            }
            .logo-line {
                display: block;
                color: white;
            }
            .logo-line.flipped {
                transform: rotateX(180deg);
            }
            .header h1 {
                margin: 0;
                font-size: 32px;
                font-weight: 800;
            }
            .content {
                padding: 40px 30px;
                background: #F5EDE0;
            }
            .content h2 {
                color: #5C4033;
                font-size: 24px;
                margin-top: 0;
            }
            .content p {
                margin: 16px 0;
                font-size: 16px;
            }
            .message-box {
                background: white;
                border-left: 4px solid #5C4033;
                padding: 20px;
                margin: 24px 0;
                border-radius: 8px;
            }
            .social-links {
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px solid #5C4033;
                text-align: center;
            }
            .social-links p {
                margin-bottom: 15px;
                font-weight: 600;
                color: #5C4033;
            }
            .social-icons {
                display: flex;
                justify-content: center;
                gap: 15px;
                flex-wrap: wrap;
            }
            .social-icons a {
                transition: transform 0.3s ease, opacity 0.3s ease;
            }
            .social-icons a:hover {
                transform: translateY(-3px);
                opacity: 0.7;
            }
            .footer {
                padding: 30px;
                text-align: center;
                font-size: 14px;
                color: #8B7355;
                background: #F5EDE0;
            }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <div class='logo-text'>
                    <span class='logo-line flipped'>codedbyklaudia</span>
                    <span class='logo-line normal'>codedbyklaudia</span>
                </div>
                <h1>✉️ Message Received!</h1>
            </div>
            
            <div class='content'>
                <h2>Hi " . htmlspecialchars($name) . ",</h2>
                
                <p>Thank you for reaching out! I've received your message and wanted to let you know that I'll get back to you within 24 hours.</p>
                
                <div class='message-box'>
                    <p><strong>Your message:</strong></p>
                    <p><strong>Subject:</strong> " . htmlspecialchars($subject) . "</p>
                    <p>" . nl2br(htmlspecialchars($message)) . "</p>
                </div>
                
                <p>In the meantime, feel free to check out my latest projects on my website or connect with me on social media.</p>
                
                <p>Looking forward to connecting!</p>
                
                <p><strong>Klaudia</strong><br>
                Web Developer<br>
                codedbyKlaudia</p>
                
                <div class='social-links'>
                    <p>Connect with me:</p>
                    <div class='social-icons'>
                        <a href='https://www.linkedin.com/in/klaudia-kulawik-886b952bb/' style='text-decoration: none; display: inline-block;'>
                            <svg width='40' height='40' viewBox='0 0 24 24' fill='#5C4033' style='display: block;'>
                                <path d='M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z'/>
                            </svg>
                        </a>
                        <a href='https://www.instagram.com/codedbyklaudia/' style='text-decoration: none; display: inline-block;'>
                            <svg width='40' height='40' viewBox='0 0 24 24' fill='#5C4033' style='display: block;'>
                                <path d='M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z'/>
                            </svg>
                        </a>
                        <a href='https://www.tiktok.com/@codedbyklaudia' style='text-decoration: none; display: inline-block;'>
                            <svg width='40' height='40' viewBox='0 0 24 24' fill='#5C4033' style='display: block;'>
                                <path d='M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z'/>
                            </svg>
                        </a>
                        <a href='https://github.com/yourusername' style='text-decoration: none; display: inline-block;'>
                            <svg width='40' height='40' viewBox='0 0 24 24' fill='#5C4033' style='display: block;'>
                                <path d='M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z'/>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>
            
            <div class='footer'>
                <p><strong>CodedByKlaudia</strong> | London, UK</p>
                <p>hello@codedbyklaudia.co.uk</p>
                <p style='margin-top: 15px; font-size: 12px; color: #999;'>
                    This is an automated confirmation email. Please do not reply to this message.
                </p>
                <p style='margin-top: 10px; font-size: 12px;'>
                    © 2025 codedbyklaudia. All rights reserved.
                </p>
            </div>
        </div>
    </body>
    </html>
    ";
    
    // Use sendEmail function from email-config.php
    return sendEmail($email, $name, $emailSubject, $htmlBody);
}
?>