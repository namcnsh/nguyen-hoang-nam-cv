"use client";
// @flow strict

import { useI18n } from "@/app/components/i18n-provider";
import Image from "next/image";
import Link from "next/link";

function HeroSection() {
  const { dictionary } = useI18n();
  const { personal } = dictionary;
  const { hero } = dictionary.home;

  return (
    <section data-section-id="home" className="denzel-hero">
      <div className="denzel-hero-image"><Image src={personal.profile} alt={personal.name} fill sizes="(max-width: 700px) 100vw, 72vw" priority /></div>
      <div className="denzel-hero-shade" aria-hidden="true" />
      <div className="denzel-hero-copy">
        <p className="denzel-hero-role">{personal.designation}</p>
        <p className="denzel-hero-greeting"><span>{hero.greetingHighlight}</span>{" "}{hero.greetingRest}</p>
        <h1><span className="denzel-hero-name">{personal.name}</span></h1>
        <div className="denzel-hero-actions">
          <a href={`mailto:${personal.email}`}>{hero.contactCta}</a>
          <Link href="#projects">{hero.caseStudyCta}</Link>
        </div>
      </div>
      <span className="denzel-hero-line" aria-hidden="true" />
    </section>
  );
};

export default HeroSection;
