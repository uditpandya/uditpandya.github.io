// Shared by the two trackers: the page's state in its address, and downloads made in the browser.
export const read = () => Object.fromEntries(new URLSearchParams(location.search));
// Browsers limit how often the address may change, so a drag or a playing slider saves once it settles.
let t = 0; export function write(o) { clearTimeout(t); t = setTimeout(() => { const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null && v !== false)).toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); }, 250); }
function save(name, type, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
// A cell that starts like a formula gets a quote in front, so a spreadsheet shows it and does not run it.
const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csvText = rows => '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
export const csv = (name, rows) => save(name, 'text/csv;charset=utf-8', csvText(rows));
// Calendar lines may be at most 75 bytes; longer ones continue on a line that starts with a space.
const fold = l => { const e = new TextEncoder(); let out = '', n = 0; for (const c of l) { const b = e.encode(c).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
const ice = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
export function icsText(events, stamp = new Date()) {
  const z = stamp.toISOString().replace(/[-:]|\.\d+/g, ''), day = (d, n = 0) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10).replace(/-/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Regulation tracker//EN', 'CALSCALE:GREGORIAN', ...events.flatMap(e => ['BEGIN:VEVENT', `UID:${ice(e.id)}@regulation-tracker`, `DTSTAMP:${z}`, `DTSTART;VALUE=DATE:${day(e.d)}`, `DTEND;VALUE=DATE:${day(e.d, 1)}`, `SUMMARY:${ice(e.t)}`, `DESCRIPTION:${ice(e.n)}`, `URL:${e.u}`, 'TRANSP:TRANSPARENT', 'END:VEVENT']), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export const ics = (name, events) => save(name, 'text/calendar;charset=utf-8', icsText(events));
export async function copy(b) { const was = b.textContent; await new Promise(r => setTimeout(r, 300)); try { await navigator.clipboard.writeText(location.href); b.textContent = 'Link copied'; } catch { b.textContent = 'Copy it from the address bar'; } setTimeout(() => b.textContent = was, 2200); }

// "" while the daily refresh is running, a plain warning once it has missed several days.
export const late = day => { const n = Math.floor((Date.now() - new Date(day + "T12:00:00Z")) / 864e5); return n > 4 ? ` The daily refresh has not run for ${n} days, so recent changes may be missing.` : ""; };
