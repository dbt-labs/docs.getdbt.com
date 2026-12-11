// Pushes widget events to the Google Tag Manager data layer the site already
// loads. Events: quickstart_widget_interact (first click per widget per page
// load) and quickstart_widget_cta (sign-up link click).
export function track(event, props) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...props });
}

export function signupUrl(guide, widget) {
  const q = new URLSearchParams({ utm_source: 'docs', utm_medium: 'quickstart_widget', utm_campaign: guide, utm_content: widget });
  return `https://www.getdbt.com/signup?${q}`;
}
