"use client";
// @flow strict

import { useI18n } from "@/app/components/i18n-provider";
import { BsPersonWorkspace } from "react-icons/bs";
import { useState } from "react";

function Experience() {
  const { dictionary, locale } = useI18n();
  const { sections } = dictionary.home;
  const [activeIndex, setActiveIndex] = useState(0);
  const experience = dictionary.experiences[activeIndex];
  const move = (direction) => setActiveIndex((index) => (index + direction + dictionary.experiences.length) % dictionary.experiences.length);

  return (
    <section data-section-id="experience" className="denzel-experience">
      <p className="denzel-eyebrow">{sections.experience}</p>
      <div className="denzel-experience-top">
        <h2>{sections.experience}</h2>
        <div className="denzel-experience-controls" data-fullpage-interactive>
          <button type="button" aria-label={locale === "en" ? "Previous experience" : "Kinh nghiệm trước"} onClick={() => move(-1)}>←</button>
          <span>{String(activeIndex + 1).padStart(2, "0")} / {String(dictionary.experiences.length).padStart(2, "0")}</span>
          <button type="button" aria-label={locale === "en" ? "Next experience" : "Kinh nghiệm tiếp"} onClick={() => move(1)}>→</button>
        </div>
      </div>
      <article key={experience.id} className="denzel-experience-card">
        <BsPersonWorkspace size={26} aria-hidden="true" />
        <div className="denzel-experience-copy">
          <p className="denzel-experience-date">{experience.duration}</p>
          <h3>{experience.title}</h3>
          <p className="denzel-experience-company">{experience.company}</p>
          <ul>{experience.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
        </div>
      </article>
      <div className="denzel-dots" aria-label={sections.experience} data-fullpage-interactive>
        {dictionary.experiences.map((item, index) => <button key={item.id} type="button" aria-label={`${item.title} ${item.company}`} aria-current={index === activeIndex ? "step" : undefined} onClick={() => setActiveIndex(index)} />)}
      </div>
    </section>
  );
};

export default Experience;
