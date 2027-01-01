/* V2 PREVIEW ONLY: replaces the real API with a local demo so the whole flow can be clicked
   end to end without creating an application or touching the calendar. Mirrors the live
   rules: 18+ required, part-time-only = not yet qualified, everyone else qualified; open
   times = Mon-Fri 12:00-2:00 + 6:00-7:30 PM, Sat 9:00-11:00, 30-minute steps, 3h notice, 5 days. */
const CLOSED = ["2026-12-31", "2027-01-01", "2027-05-31", "2027-07-05", "2027-09-06", "2027-11-25", "2027-11-26", "2027-12-24", "2027-12-25", "2027-12-31"];
function demoSlots() {
  const out = [], now = Date.now() + 3 * 3600e3, d = new Date();
  d.setHours(0, 0, 0, 0);
  let days = 0;
  for (let i = 0; i < 14 && days < 5; i++) {
    const day = new Date(d.getTime() + i * 864e5), wd = day.getDay();
    const iso = day.getFullYear() + "-" + String(day.getMonth() + 1).padStart(2, "0") + "-" + String(day.getDate()).padStart(2, "0");
    if (CLOSED.indexOf(iso) >= 0) continue;   // same holidays the live calendar blocks
    const wins = wd === 0 ? [] : wd === 6 ? [[9, 0, 11, 0]] : [[12, 0, 14, 0], [18, 0, 19, 30]];
    let any = false;
    wins.forEach(([h1, m1, h2, m2]) => {
      for (let t = h1 * 60 + m1; t + 20 <= h2 * 60 + m2; t += 30) {
        const s = new Date(day); s.setHours(Math.floor(t / 60), t % 60);
        if (s.getTime() > now) { out.push(s.toISOString()); any = true; }
      }
    });
    if (any) days++;
  }
  return out;
}
api = async function (action, data) {
  await new Promise((r) => setTimeout(r, 450));
  if (action === "ap_submit") {
    const a = data.answers || {};
    const status = !data.adult ? "not_fit" : a.commit === "part" ? "not_yet" : "qualified";
    return { ok: true, id: "demo00000000", status, booked: null, slots: status === "not_fit" ? [] : demoSlots() };
  }
  if (action === "ap_book") return { ok: true, booked: data.start };
  return { ok: true };
};
