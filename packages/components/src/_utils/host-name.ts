/** The host of a link without `www.`, or the link itself when it is not a full URL. */
export function hostName(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, '') || href;
  } catch {
    return href;
  }
}
