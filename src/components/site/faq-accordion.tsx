"use client";

import { useState } from "react";

export default function FaqAccordion({ items }: { items: readonly (readonly [string, string])[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return <div className="daywise-faq-list">
    {items.map(([question, answer], index) => {
      const isOpen = openIndex === index;
      const answerId = `daywise-faq-answer-${index}`;
      return <section className={`daywise-faq-item ${isOpen ? "is-open" : ""}`} key={question}>
        <h2><button type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenIndex(isOpen ? null : index)}>
          <span>{String(index + 1).padStart(2, "0")}</span><span>{question}</span><b aria-hidden="true">{isOpen ? "−" : "+"}</b>
        </button></h2>
        <div className="daywise-faq-answer" id={answerId} aria-hidden={!isOpen}>
          <div><p>{answer}</p></div>
        </div>
      </section>;
    })}
  </div>;
}
