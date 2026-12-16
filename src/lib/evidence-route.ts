/**
 * Evidence routes are stored against the English tree ('/en/proof') or as bare shared-tree paths
 * ('/work/phoenix', which the middleware sends to the visitor's locale). Localize the first kind
 * and pass the second through unchanged.
 */
export function evidenceRoute(locale: 'en' | 'fa', route: string): string {
  return route.startsWith('/en/') ? '/' + locale + route.slice(3) : route;
}
