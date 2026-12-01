import { ExternalLink, MessageCircle, Phone, Send } from "lucide-react";
import { track } from "../domain.mjs";

export default function ContactChannels() {
  return (
    <nav className="contact-channels" aria-label="Связаться с MOTORPOINT">
      <a
        className="channel-link"
        href="tel:+79818565953"
        onClick={() => track("contact_clicked")}
      >
        <Phone size={20} aria-hidden="true" />
        <span>
          Позвонить<small>+7 981 856-59-53</small>
        </span>
      </a>
      <a
        className="channel-link"
        href="https://t.me/+79818565953"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("contact_clicked")}
      >
        <Send size={20} aria-hidden="true" />
        <span>Telegram</span>
        <ExternalLink size={14} aria-hidden="true" />
      </a>
      <a
        className="channel-link"
        href="https://wa.me/79818565953"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("contact_clicked")}
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span>WhatsApp</span>
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    </nav>
  );
}
