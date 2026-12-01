import { MessageCircle, Phone, Send } from "lucide-react";

export default function ContactChannels() {
  return (
    <nav className="contact-channels" aria-label="Связаться с MOTORPOINT">
      <button className="channel-link" type="button" disabled title="Контакт пока не указан">
        <Phone size={20} aria-hidden="true" /><span>Позвонить</span>
      </button>
      <button className="channel-link" type="button" disabled title="Контакт пока не указан">
        <Send size={20} aria-hidden="true" /><span>Telegram</span>
      </button>
      <button className="channel-link" type="button" disabled title="Контакт пока не указан">
        <MessageCircle size={20} aria-hidden="true" /><span>WhatsApp</span>
      </button>
    </nav>
  );
}
