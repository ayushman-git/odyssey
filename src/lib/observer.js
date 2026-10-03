// Where the site's skies are observed from, and the clock they run on.

export const OBSERVER = {
  name: "Hyderabad",
  lat: 17.385,
  lon: 78.4867,
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
};

// Sidereal motion is invisible at 1x, so the sky runs a minute per second.
export const TIME_SCALE = 60;

const RAD = Math.PI / 180;

export function localSiderealTime(ms) {
  const julianDate = ms / 86400000 + 2440587.5;
  const gmst = 280.46061837 + 360.98564736629 * (julianDate - 2451545.0);
  return ((((gmst + OBSERVER.lon) % 360) + 360) % 360) * RAD;
}
