import { useState } from "react";
import { LuSend } from "react-icons/lu";
import { validateContact } from "../../contactValidation.js";
import "./ContactForm.css";

const CONTACT_API_ENDPOINT = "/api/contact";
const SEND_ERROR = "Couldn’t send your message. Try again or email me directly.";
const IDLE = { type: "idle", text: "" };

const INITIAL_FORM = {
  name: "",
  email: "",
  message: "",
  company: "",
};

export default function ContactForm() {
  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [status, setStatus] = useState(IDLE);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onFieldChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (!status.field || status.field === name) setStatus(IDLE);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (formValues.company.trim()) {
      setStatus({ type: "success", text: "Message sent successfully." });
      return;
    }

    const contact = validateContact(formValues);
    if (contact.error) {
      setStatus({ type: "error", field: contact.field, text: contact.error });
      if (contact.field) event.currentTarget.elements.namedItem(contact.field).focus();
      return;
    }

    setIsSubmitting(true);
    setStatus(IDLE);

    try {
      const response = await fetch(CONTACT_API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contact),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || payload?.ok !== true) {
        const text = typeof payload?.message === "string" && payload.message.trim();
        setStatus({ type: "error", text: text || SEND_ERROR });
        return;
      }

      setStatus({
        type: "success",
        text: "Thanks for writing! Your message was sent.",
      });

      setFormValues(INITIAL_FORM);
    } catch {
      setStatus({ type: "error", text: SEND_ERROR });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: formValues[name],
    onChange: onFieldChange,
    readOnly: isSubmitting,
    required: true,
    "aria-invalid": status.field === name || undefined,
    "aria-describedby": status.field === name ? "contact-error" : undefined,
  });
  const fieldError = (name) => status.field === name && (
    <p id="contact-error" role="alert">{status.text}</p>
  );

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate aria-label="Send a message">
      <input
        type="text"
        name="company"
        value={formValues.company}
        onChange={onFieldChange}
        className="contact-form-honeypot"
        autoComplete="off"
        tabIndex={-1}
        aria-hidden="true"
      />

      <div className="contact-form-letter">
        <div className="contact-form-greeting">
          <label htmlFor="contact-message">
            Dear Karnajeet,<span className="visually-hidden"> Message</span>
          </label>
          <span className="contact-form-stamp" aria-hidden="true" />
        </div>
        <textarea {...fieldProps("message")} rows={4} placeholder="Tell me about the role or project…" />
        {fieldError("message")}
      </div>

      <div className="contact-form-grid">
        <div>
          <label htmlFor="contact-name">Your name</label>
          <input {...fieldProps("name")} type="text" autoComplete="name" />
          {fieldError("name")}
        </div>
        <div>
          <label htmlFor="contact-email">Email address</label>
          <input {...fieldProps("email")} type="email" autoComplete="email" />
          {fieldError("email")}
        </div>
      </div>

      <div className="contact-form-actions">
        <p role="status" className={status.field ? undefined : status.type}>
          {status.field || !status.text ? "I save your message so I can reply." : status.text}
        </p>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send message"} <LuSend aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
