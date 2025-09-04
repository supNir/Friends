<?php
namespace PHPMailer\PHPMailer;

class PHPMailer {
    public $Host = '';
    public $Port = 25;
    public $SMTPAuth = false;
    public $Username = '';
    public $Password = '';
    public $SMTPSecure = '';
    public $CharSet = 'UTF-8';
    public $SMTPDebug = 0;
    public $ErrorInfo = '';
    
    private $to = [];
    private $from = '';
    private $fromName = '';
    private $subject = '';
    private $body = '';
    private $isHTML = false;
    
    public function __construct($exceptions = false) {
        $this->exceptions = $exceptions;
    }
    
    public function isSMTP() {
        return true;
    }
    
    public function setFrom($address, $name = '') {
        $this->from = $address;
        $this->fromName = $name;
        return true;
    }
    
    public function addAddress($address, $name = '') {
        $this->to[] = ['address' => $address, 'name' => $name];
        return true;
    }
    
    public function isHTML($ishtml = true) {
        $this->isHTML = $ishtml;
    }
    
    public function send() {
        $headers = [];
        $headers[] = 'MIME-Version: 1.0';
        $headers[] = 'Content-Type: ' . ($this->isHTML ? 'text/html' : 'text/plain') . '; charset=' . $this->CharSet;
        $headers[] = 'From: ' . $this->fromName . ' <' . $this->from . '>';
        
        foreach ($this->to as $to) {
            $result = mail(
                $to['address'],
                $this->subject,
                $this->body,
                implode("\r\n", $headers)
            );
            
            if (!$result) {
                $this->ErrorInfo = error_get_last()['message'];
                return false;
            }
        }
        
        return true;
    }
    
    public function __set($name, $value) {
        if (property_exists($this, $name)) {
            $this->$name = $value;
        }
    }
} 