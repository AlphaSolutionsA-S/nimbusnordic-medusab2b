import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"

// next-intl's own locale header. The language is chosen on the server from the country-language
// publication (src/i18n/request.ts), so a client-sent value is removed and never replaced.
const NEXT_INTL_LOCALE_HEADER = "X-NEXT-INTL-LOCALE"
const STOREFRONT_PATHNAME_HEADER = "X-STOREFRONT-PATHNAME"
// The URL's country for src/i18n/request.ts; set only here, from the matched URL segment.
const STOREFRONT_COUNTRY_HEADER = "X-STOREFRONT-COUNTRY"

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
const PUBLISHABLE_API_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "gb"

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: Date.now(),
}

export async function getRegionMap(cacheId: string) {
  const { regionMap, regionMapUpdated } = regionMapCache

  if (
    !regionMap.keys().next().value ||
    regionMapUpdated < Date.now() - 3600 * 1000
  ) {
    let regions: HttpTypes.StoreRegion[] | undefined

    try {
      // Fetch regions from Medusa. We can't use the JS client here because middleware is running on Edge and the client needs a Node environment.
      ;({ regions } = await fetch(`${BACKEND_URL}/store/regions`, {
        headers: {
          "x-publishable-api-key": PUBLISHABLE_API_KEY!,
        },
        next: {
          revalidate: 3600,
          tags: [`regions-${cacheId}`],
        },
      }).then(async (response) => {
        const json = await response.json()

        if (!response.ok) {
          throw new Error(json.message)
        }

        return json
      }))
    } catch (error) {
      // Keep using the regions we have until the backend is back, so an outage doesn't break every page
      if (regionMap.size) {
        return regionMap
      }

      throw error
    }

    if (!regions?.length) {
      throw new Error(
        "No regions found. Please set up regions in your Medusa Admin."
      )
    }

    // Create a map of country codes to regions.
    const newRegionMap = new Map<string, HttpTypes.StoreRegion>()
    regions.forEach((region: HttpTypes.StoreRegion) => {
      region.countries?.forEach((c) => {
        newRegionMap.set(c.iso_2 ?? "", region)
      })
    })

    regionMapCache.regionMap = newRegionMap
    regionMapCache.regionMapUpdated = Date.now()
  }

  return regionMapCache.regionMap
}

/**
 * Resolves the country code from the URL, falling back to the store default.
 * Not IP-based, so crawlers and AI agents get a stable redirect.
 */
export async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  try {
    let countryCode

    const urlCountryCode = request.nextUrl.pathname.split("/")[1]?.toLowerCase()

    if (urlCountryCode && regionMap.has(urlCountryCode)) {
      countryCode = urlCountryCode
    } else if (regionMap.has(DEFAULT_REGION)) {
      countryCode = DEFAULT_REGION
    } else if (regionMap.keys().next().value) {
      countryCode = regionMap.keys().next().value
    }

    return countryCode
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error(
        "Middleware.ts: Error getting the country code. Did you set up regions in your Medusa Admin and define a NEXT_PUBLIC_MEDUSA_BACKEND_URL environment variable?"
      )
    }
  }
}

async function setCacheId(request: NextRequest, response: NextResponse) {
  const cacheId = request.nextUrl.searchParams.get("_medusa_cache_id")

  if (cacheId) {
    return cacheId
  }

  const newCacheId = crypto.randomUUID()
  response.cookies.set("_medusa_cache_id", newCacheId, { maxAge: 60 * 60 * 24 })
  return newCacheId
}

/**
 * Middleware to handle region selection and cache id.
 */
export async function middleware(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const requestHeaders = new Headers(request.headers)
  requestHeaders.delete("x-payload-live-preview")
  requestHeaders.delete(NEXT_INTL_LOCALE_HEADER)
  requestHeaders.delete(STOREFRONT_COUNTRY_HEADER)
  // Route context for missing-translation reports; always overwritten, never taken from the client,
  // and without the query string. src/i18n/request.ts sanitizes it before use.
  requestHeaders.set(STOREFRONT_PATHNAME_HEADER, request.nextUrl.pathname)
  const cartId = searchParams.get("cart_id")
  const checkoutStep = searchParams.get("step")
  const cacheIdCookie = request.cookies.get("_medusa_cache_id")
  const cartIdCookie = request.cookies.get("_medusa_cart_id")

  let redirectUrl = request.nextUrl.href

  let response = NextResponse.redirect(redirectUrl, 307)

  // Set a cache id to invalidate the cache for this instance only
  const cacheId = await setCacheId(request, response)

  const regionMap = await getRegionMap(cacheId)

  const countryCode = regionMap && (await getCountryCode(request, regionMap))

  const urlHasCountryCode =
    countryCode &&
    request.nextUrl.pathname.split("/")[1]?.toLowerCase() === countryCode

  const isRoot = request.nextUrl.pathname === "/" && countryCode && !cartId

  // Serve the page directly instead of redirecting to set the cache cookie, and
  // serve the default region at "/", so cookieless agents and crawlers get content.
  if (countryCode && ((urlHasCountryCode && (!cartId || cartIdCookie)) || isRoot)) {
    // Only the exact segment (or the rewrite target at "/"): the layout reads the same segment
    // from its params, so both resolve the same language.
    if (isRoot || request.nextUrl.pathname.split("/")[1] === countryCode) {
      requestHeaders.set(STOREFRONT_COUNTRY_HEADER, countryCode)
    }

    if (
      request.nextUrl.pathname.endsWith("/account/claims") &&
      searchParams.get("livePreview") === "true"
    ) {
      requestHeaders.set("x-payload-live-preview", "true")
    }

    const init = { request: { headers: requestHeaders } }
    const pageResponse = isRoot
      ? NextResponse.rewrite(new URL(`/${countryCode}`, request.url), init)
      : NextResponse.next(init)
    if (!cacheIdCookie) {
      pageResponse.cookies.set("_medusa_cache_id", cacheId, {
        maxAge: 60 * 60 * 24,
      })
    }
    return pageResponse
  }

  // check if the url is a static asset: a file name only, like /robots.txt.
  // A "." in an earlier segment, like /old-page.html/store, is a page.
  if (/\.[a-z0-9]+$/i.test(request.nextUrl.pathname)) {
    // Forward the overwritten headers so a client-supplied pathname header never passes through.
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }

  const redirectPath =
    request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname

  const queryString = request.nextUrl.search ? request.nextUrl.search : ""

  // If no country code is set, we redirect to the relevant region.
  if (!urlHasCountryCode && countryCode) {
    redirectUrl = `${request.nextUrl.origin}/${countryCode}${redirectPath}${queryString}`
    response = NextResponse.redirect(`${redirectUrl}`, 307)
  }

  // If a cart_id is in the params, we set it as a cookie and redirect to the address step.
  if (cartId && !checkoutStep) {
    redirectUrl = `${redirectUrl}&step=address`
    response = NextResponse.redirect(`${redirectUrl}`, 307)
    response.cookies.set("_medusa_cart_id", cartId, { maxAge: 60 * 60 * 24 })
  }

  return response
}

export const config = {
  matcher: [
    "/((?!api/|ucp/|buy/|\\.well-known/|_next/static|_next/image|favicon.ico|images/|assets/|.*\\.(?:png|svg|jpg|jpeg|gif|webp)$).*)",
  ],
}
