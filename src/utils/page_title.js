import settings from "@/settings";

export function getPageTitle(pageTitle) {
  if (pageTitle) {
    return `${pageTitle} - ${settings.title}`;
  }
  return `${settings.title}`;
}
