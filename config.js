/*
 * Konfiguration der Landingpage (nur oeffentliche Werte, hier steht nie ein Schluessel).
 *
 *   formEndpoint   – Funktion, die das Formular entgegennimmt und den Kontakt in Brevo speichert (api/lead.js).
 *   bookedEndpoint – Funktion, die nach einer Calendly-Buchung den Status setzt (api/booked.js).
 *   bookingPage    – Seite mit der Terminbuchung, auf die nach dem Formular weitergeleitet wird.
 *   thanksPage     – Dankeseite nach einer echten Buchung.
 *   vslVideo       – (alt) YouTube-ID des frueheren Mini-VSL, wird nicht mehr genutzt.
 *   scrollVideo    – 9:16-Video der Scroll-Sektion: { src: "assets/video/xyz.mp4", poster: "assets/video/xyz.jpg" }. Solange src leer ist, steht dort ein Platzhalter.
 *
 * TESTMODUS: Nur auf localhost/127.0.0.1 ohne API-Server wird ein erfolgreicher Versand simuliert.
 * Mit ?fail=1 in der URL laesst sich der Fehlerfall pruefen.
 */
window.VISCA_CONFIG = {
  formEndpoint: "/api/lead",
  bookedEndpoint: "/api/booked",
  bookingPage: "brand-check.html",
  thanksPage: "danke.html",
  vslVideo: "",
  scrollVideo: { src: "", poster: "" },
  calendlyUrl: "https://calendly.com/jannik-viscamarketing/30min",
  privacyUrl: "https://viscamarketing.com/rechtliches",
  localTestMode: true
};
