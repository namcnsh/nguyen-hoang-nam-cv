"use client";

import Link from "next/link";
import FullPageShell from "./components/full-page-shell";
import { useI18n } from "./components/i18n-provider";

export default function NotFound() {
  const { dictionary } = useI18n();
  const copy = dictionary.common;
  return <FullPageShell sections={[{
    id: "not-found",
    label: "404",
    tone: "dark",
    content: <section className="denzel-not-found">
      <p className="denzel-eyebrow">404</p>
      <h1>{copy.notFoundTitle}</h1>
      <p>{copy.notFoundDescription}</p>
      <Link href="/">{copy.goHome}</Link>
    </section>,
  }]} className="fp-denzel" />;
}
