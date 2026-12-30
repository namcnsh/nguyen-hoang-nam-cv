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
      <div className="denzel-hero-image">
        <div className="denzel-hero-image-frame">
          <Image src={personal.heroProfile ?? personal.profile} alt={personal.name} fill sizes="(max-width: 700px) 100vw, 57vh" priority />
        </div>
      </div>
      <div className="denzel-hero-shade" aria-hidden="true" />
      <div className="denzel-hero-copy">
        <p className="denzel-hero-role">{personal.designation}</p>
        <p className="denzel-hero-greeting"><span>{hero.greetingHighlight}</span>{" "}{hero.greetingRest}</p>
        <h1><span className="denzel-hero-name">{personal.name}</span></h1>
        <div className="denzel-hero-actions">
          <Link href="#contact">{hero.contactCta}</Link>
          <Link href="#projects">{hero.caseStudyCta}</Link>
        </div>
      </div>
      <span className="denzel-hero-line" aria-hidden="true" />
    </section>
  );
};

export default HeroSection;
