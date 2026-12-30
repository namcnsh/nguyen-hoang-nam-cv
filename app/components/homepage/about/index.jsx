"use client";
// @flow strict

import { useI18n } from "@/app/components/i18n-provider";
import Image from "next/image";

function AboutSection() {
  const { dictionary } = useI18n();
  const { sections, aboutEyebrow, aboutHighlights } = dictionary.home;

  return (
    <section data-section-id="about" className="denzel-about">
      <div className="denzel-about-photo"><Image src={dictionary.personal.profile} alt={dictionary.personal.name} fill sizes="(max-width: 768px) 80vw, 34vw" /></div>
      <div className="denzel-about-copy">
        <p className="denzel-eyebrow">{aboutEyebrow}</p>
        <h2>{sections.about}</h2>
        <p className="denzel-about-description">{dictionary.personal.description}</p>
        <ul>{aboutHighlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
      </div>
    </section>
  );
};

export default AboutSection;
