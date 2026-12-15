// Pushes widget events to the Google Tag Manager data layer the site already
// loads. Event: quickstart_widget_interact (first click per widget per page
// load).
export function track(event, props) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...props });
}
