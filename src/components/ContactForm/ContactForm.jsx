import { useState } from "react";
import { validateContact } from "../../contactValidation.js";
import "./ContactForm.css";

const CONTACT_API_ENDPOINT = "/api/contact";

const INITIAL_FORM = {
  name: "",
  email: "",
  message: "",
  company: "",
};

export default function ContactForm() {
  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onFieldChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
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
      setStatus({ type: "error", text: contact.error });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "idle", text: "" });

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
        throw new Error(
          payload?.message || "Message could not be stored right now.",
        );
      }

      setStatus({
        type: "success",
        text: "Message sent. Thank you.",
      });

      setFormValues(INITIAL_FORM);
    } catch (error) {
      setStatus({
        type: "error",
        text:
          error?.message ||
          "Message could not be stored right now. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-form-shell">
      <div className="contact-form-head">
        <h3 className="contact-form-title">Send a message</h3>
        <p className="contact-form-subtitle">
          Tell me about the role, project or idea.
        </p>
      </div>

      <form className="contact-form" onSubmit={onSubmit} noValidate>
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

        <div className="contact-form-grid">
          <label className="contact-form-field" htmlFor="contact-name">
            Full Name
            <input
              id="contact-name"
              name="name"
              type="text"
              value={formValues.name}
              readOnly={isSubmitting}
              onChange={onFieldChange}
              placeholder="Your name"
              required
            />
          </label>

          <label className="contact-form-field" htmlFor="contact-email">
            Email Address
            <input
              id="contact-email"
              name="email"
              type="email"
              value={formValues.email}
              readOnly={isSubmitting}
              onChange={onFieldChange}
              placeholder="you@example.com"
              required
            />
          </label>
        </div>

        <label className="contact-form-field" htmlFor="contact-message">
          Your Message
          <textarea
            id="contact-message"
            name="message"
            value={formValues.message}
            readOnly={isSubmitting}
            onChange={onFieldChange}
            rows={5}
            placeholder="Tell me what you are building, role details, timeline, or collaboration idea."
            required
          />
        </label>

        <div className="contact-form-actions">
          <p className="contact-form-note">
            Your message is stored for follow-up communication.
          </p>

          <button
            type="submit"
            className="btn contact-form-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending…" : "Send Message"}
          </button>
        </div>

        {status.type !== "idle" && (
          <p className={`contact-form-status ${status.type}`} role="status">{status.text}</p>
        )}
      </form>
    </div>
  );
}
