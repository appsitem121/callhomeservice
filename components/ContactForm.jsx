"use client";
import { useState } from "react";
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = encodeURIComponent(`Website message from ${f.get("name")}`);
    const body = encodeURIComponent(`${f.get("message")}\n\nFrom: ${f.get("name")} <${f.get("email")}>`);
    window.location.href = `mailto:support@callhomeservice.com?subject=${subject}&body=${body}`;
    setSent(true);
  }
  if (sent) return <p className="guidelead">Thanks — your email app should open with your message ready to send. We reply as soon as we can.</p>;
  return (
    <form className="contactform" onSubmit={submit}>
      <label>Your name<input name="name" required placeholder="Full name" /></label>
      <label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label>
      <label>How can we help?<textarea name="message" required rows={5} placeholder="Tell us what you need…" /></label>
      <button className="btn amber" type="submit">Send message</button>
    </form>
  );
}
