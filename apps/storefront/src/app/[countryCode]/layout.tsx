import { setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { getCountryLanguageForCountry } from "@/lib/data/country-languages"
import { getRegion } from "@/lib/data/regions"
import { getRuntimeMessages } from "@/lib/data/ui-translations"
import HtmlLangSync from "@/modules/common/components/html-lang-sync"
import TranslationProvider from "@/modules/common/components/translation-provider"

export default async function CountryLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  // The middleware lets paths with a "." through without checking the country code
  if (!(await getRegion(countryCode.toLowerCase()))) {
    notFound()
  }

  // Same request-memoized snapshot as src/i18n/request.ts, so the server config and the client
  // provider always carry the same language for this country.
  const { locale } = await getCountryLanguageForCountry(countryCode)

  setRequestLocale(locale)

  // Same React-memoized loader as src/i18n/request.ts, so this adds no second backend request.
  const runtime = await getRuntimeMessages(locale)

  return (
    <TranslationProvider
      locale={locale}
      messages={runtime.messages}
      available={runtime.availability === "available"}
    >
      <HtmlLangSync />
      {children}
    </TranslationProvider>
  )
}
