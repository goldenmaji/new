/* The Garner office on Google Maps */
export const MAP_LINK = 'https://maps.app.goo.gl/eTnjE5h58qjNMW4m7';
export const STREET_VIEW = 'https://www.google.com/maps/embed?pb=!3m2!1sen!2ske!4v1798658222056!5m2!1sen!2ske!6m8!1m7!1s5Lg1L_AgOiGzjmQ5ryIZ8g!2m2!1d35.69930079972818!2d-78.64213368984257!3f39.07623657175048!4f-0.4089153570320434!5f0.7820865974627469';
export const GEO = { lat: 35.699232, lng: -78.6418058 };
export const directions = (from?: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('837 Oakwater Dr, Garner, NC 27529')}${from ? '&origin=' + encodeURIComponent(from) : ''}`;
export const mapOf = (q: string) => 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(q);
/* Profiles linked from the previous website */
export const SOCIAL: [string, string][] = [["Facebook", "https://www.facebook.com/profile.php?id=100010812195559"], ["YouTube", "https://www.youtube.com/@GoldenCareLLC"], ["X", "https://x.com/GoldenCarellcnc"], ["Pinterest", "https://www.pinterest.com/goldencarencllc/"], ["Reddit", "https://www.reddit.com/user/goldencarellc/"], ["Bluesky", "https://bsky.app/profile/goldencarencllc.bsky.social"]];
