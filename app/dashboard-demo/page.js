import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import DashboardDemoPageContent from "../components/dashboard-demo-page";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "../../utils/i18n/config";
import { getDictionary } from "../../utils/i18n/dictionaries";

const REPORT_ROOT = path.join(process.cwd(), "public", "reports", "marketing");
const MONTHS = new Set(["all", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]);
const CONTACTS = new Set(["all", "cellular", "telephone"]);
const VIEWS = new Set(["overview", "analysis", "data", "automation"]);

async function readScope(manifest, month, contact) {
  const publicPath = manifest?.scopes?.[`${month}|${contact}`]?.data;
  const prefix = "/reports/marketing/releases/";
  if (typeof publicPath !== "string" || !publicPath.startsWith(prefix)) return null;
  const relativePath = publicPath.slice("/reports/marketing/".length);
  if (relativePath.split("/").some((part) => part === ".." || part === ".")) return null;
  try {
    return JSON.parse(await readFile(path.join(REPORT_ROOT, relativePath), "utf8"));
  } catch {
    return null;
  }
}

export async function generateMetadata() {
  const cookieStore = await cookies();
  return getDictionary(normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value)).metadata.dashboard;
}

export default async function DashboardDemoPage({ searchParams }) {
  const params = await searchParams;
  const month = MONTHS.has(params?.month) ? params.month : "all";
  const contact = CONTACTS.has(params?.contact) ? params.contact : "all";
  const requestedView = params?.view ?? params?.section;
  const viewAliases = { trend: "analysis", acquisition: "analysis", funnel: "analysis", products: "data", methodology: "automation", actions: "automation" };
  const view = VIEWS.has(requestedView) ? requestedView : viewAliases[requestedView] ?? "overview";
  let manifest = null;
  let initialData = null;
  let loadError = false;

  try {
    manifest = JSON.parse(await readFile(path.join(REPORT_ROOT, "manifest.json"), "utf8"));
    if (manifest.status === "ready") {
      initialData = await readScope(manifest, month, contact);
      loadError = !initialData;
    }
  } catch {
    loadError = true;
  }

  return <DashboardDemoPageContent manifest={manifest} initialData={initialData} initialMonth={month} initialContact={contact} initialView={view} loadError={loadError} />;
}
