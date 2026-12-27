export function validateContact({ name, email, message, source = "", company = "" }) {
  if ([name, email, message, source, company].some(value => typeof value !== "string" || value.includes("\0"))) {
    return { error: "Contact fields must contain plain text." };
  }

  name = name.trim();
  email = email.trim();
  message = message.trim();
  source = source.trim() || "portfolio-contact-form";

  if (message.length < 10) return { field: "message", error: "Please write at least 10 characters." };
  if (message.length > 4000) return { field: "message", error: "Please limit your message to 4,000 characters." };
  if (name.length < 2) return { field: "name", error: "Please enter at least two characters." };
  if (name.length > 140) return { field: "name", error: "Please limit your name to 140 characters." };
  if (email.length > 190) return { field: "email", error: "Please limit your email address to 190 characters." };
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    return { field: "email", error: "Please enter a valid email address." };
  }
  if (source.length > 80) return { error: "Source is too long." };

  return { name, email, message, source };
}
