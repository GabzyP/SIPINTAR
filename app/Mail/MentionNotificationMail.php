<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class MentionNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public $agenda;
    public $user;
    public $executiveNames;

    /**
     * Create a new message instance.
     */
    public function __construct($agenda, $user, array $executiveNames = [])
    {
        $this->agenda = $agenda;
        $this->user = $user;
        $this->executiveNames = $executiveNames;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $title = is_object($this->agenda) ? $this->agenda->title : ($this->agenda['title'] ?? 'Acara Baru');
        return new Envelope(
            subject: "[SIPINTAR ADPIM] Anda Dimention dalam Acara: {$title}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.mention_notification',
        );
    }

    /**
     * Get the attachments for the message.
     */
    public function attachments(): array
    {
        return [];
    }
}
