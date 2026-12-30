"use client";

import FullPageShell from "../full-page-shell";
import AboutSection from "./about";
import AdsScreenshots from "./ads-screenshots";
import Education from "./education";
import Experience from "./experience";
import HeroSection from "./hero-section";
import Projects from "./projects";
import Skills from "./skills";
import { useI18n } from "../i18n-provider";

export default function PortfolioHome() {
  const { dictionary } = useI18n();
  const labels = dictionary.home.sections;
  const projects = dictionary.projects.slice(0, 4);
  const slides = [
    { id: "home", label: dictionary.nav.homeAriaLabel, tone: "dark", content: <HeroSection /> },
    { id: "about", aliases: ["contact"], label: labels.about, tone: "light", content: <AboutSection /> },
    { id: "experience", label: labels.experience, tone: "dark", content: <Experience /> },
    { id: "skills", label: labels.skills, tone: "light", content: <Skills /> },
    { id: "projects", aliases: ["featured-case-studies", "project-1"], label: projects[0]?.name ?? labels.projects, menuGroup: { id: "projects", label: labels.projects }, tone: "dark", content: <Projects projectId={1} /> },
    { id: "project-2", label: projects[1]?.name ?? labels.projects, menuGroup: { id: "projects", label: labels.projects }, tone: "dark", content: <Projects projectId={2} /> },
    { id: "project-3", label: projects[2]?.name ?? labels.projects, menuGroup: { id: "projects", label: labels.projects }, tone: "dark", content: <Projects projectId={3} /> },
    { id: "project-4", label: projects[3]?.name ?? labels.projects, menuGroup: { id: "projects", label: labels.projects }, tone: "dark", content: <Projects projectId={4} /> },
    { id: "ads-screenshots", label: labels.adsScreenshots, tone: "light", content: <AdsScreenshots /> },
    { id: "education", label: labels.education, tone: "dark", content: <Education /> },
  ];
  return <FullPageShell sections={slides} className="fp-denzel" />;
}
