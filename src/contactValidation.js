export function validateContact({ name, email, message, source = "", company = "" }) {
  if ([name, email, message, source, company].some(value => typeof value !== "string" || value.includes("\0"))) {
    return { error: "Contact fields must contain plain text." };
  }

  name = name.trim();
  email = email.trim();
  message = message.trim();
  source = source.trim() || "portfolio-contact-form";

  if (name.length < 2) return { error: "Please enter your full name." };
  if (name.length > 140) return { error: "Please limit your name to 140 characters." };
  if (email.length > 190 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    return { error: "Please enter a valid email address of up to 190 characters." };
  }
  if (message.length < 10) return { error: "Please add a bit more detail to your message." };
  if (message.length > 4000) return { error: "Please limit your message to 4,000 characters." };
  if (source.length > 80) return { error: "Source is too long." };

  return { name, email, message, source };
}
