import { useLayoutEffect, useRef, useState } from "react";
import { review } from "./preview";

export function InquiryForm() {
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState("");
  const summary = useRef(null);
  const message = useRef(null);
  const editing = useRef(false);
  const noteId = review ? undefined : "preview-note";
  useLayoutEffect(() => {
    if (draft) summary.current?.focus();
    else if (editing.current) message.current?.focus();
    editing.current = false;
  }, [draft]);
  function preview(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = name => data.get(name).trim();
    setDraft(value("name") + "  <" + value("email") + ">\n\n" + value("message"));
    setCopied("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied("Copied");
    } catch {
      setCopied("Select the draft text to copy it.");
    }
  }
  return <div className="inquiry">
    <form onSubmit={preview} hidden={!!draft} aria-describedby={noteId}>
      <label><span className="sr-only">Your name</span>
        <input required name="name" placeholder="Name" autoComplete="name" maxLength={100} pattern=".*\S.*" />
      </label>
      <label><span className="sr-only">Email address</span>
        <input required name="email" placeholder="Email" type="email" autoComplete="email" maxLength={254} />
      </label>
      <label><span className="sr-only">Tell us about your project</span>
        <textarea required ref={message} rows="3" name="message" placeholder="Tell us about your project" maxLength={4000}
          onChange={event => event.target.setCustomValidity(event.target.value.trim() ? "" : "Tell us a little about the project.")} />
      </label>
      <button className="button" aria-describedby={noteId} type="submit">Send us a message</button>
      {noteId && <small id={noteId}>Design preview. All work shown is illustrative. This form creates a draft only.</small>}
    </form>
    {draft && <div className="review">
      <h3 ref={summary} tabIndex={-1}>Your draft</h3>
      <p>This local preview can’t send email. You can copy your message below.</p>
      <blockquote>{draft}</blockquote>
      <div>
        <button className="button" onClick={() => { editing.current = true; setDraft(null); }}>Edit message</button>
        <button className="copy" onClick={copy}>Copy draft</button>
      </div>
      <span role="status">{copied}</span>
    </div>}
  </div>;
}
