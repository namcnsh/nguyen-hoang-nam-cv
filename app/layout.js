import { GoogleTagManager } from "@next/third-parties/google";
import { cookies } from "next/headers";
import { Karla, Lato } from "next/font/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getDictionary } from "../utils/i18n/dictionaries";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "../utils/i18n/config";
import { I18nProvider } from "./components/i18n-provider";
import "./css/card.scss";
import "./css/globals.scss";
const karla = Karla({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--font-karla", display: "swap" });
const lato = Lato({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--font-lato", display: "swap" });

export async function generateMetadata() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

  return getDictionary(locale).metadata.home;
}

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${karla.variable} ${lato.variable}`} suppressHydrationWarning>
        <I18nProvider initialLocale={locale}>
          <ToastContainer />
          {children}
        </I18nProvider>
        {process.env.NEXT_PUBLIC_GTM && <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM} />}
      </body>
    </html>
  );
}
