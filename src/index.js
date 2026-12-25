/**
 * A preflight only: never promises availability, reserves inventory, or sends messages.
 * All dates are property-local civil dates, not UTC timestamps.
 */
const DAY = 86400000;
function day(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const t = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 10) !== value) return null;
  return t / DAY;
}
function period(start, end) {
  const a = day(start), b = day(end);
  return a === null || b === null || b <= a ? null : [a, b];
}
const overlaps = (a, b) => a[0] < b[1] && b[0] < a[1];
const integer = (v, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= min && v <= max;
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export function checkStay(input) {
  const blocked = [], review = [];
  const block = code => { if (!blocked.includes(code)) blocked.push(code); };
  const ask = code => { if (!review.includes(code)) review.push(code); };
  const result = () => Object.freeze({
    status: blocked.length ? 'blocked' : review.length ? 'review' : 'eligible_for_review',
    blocked: Object.freeze(blocked), review: Object.freeze(review), bookingConfirmed: false
  });
  if (!obj(input) || !obj(input.inquiry) || !obj(input.property)) { ask('invalid_input'); return result(); }
  const { inquiry: q, property: p, calendar: c, asOf } = input;
  const stay = period(q.checkIn, q.checkOut), now = day(asOf);
  if (!stay) ask('invalid_stay_dates');
  if (now === null) ask('invalid_as_of');
  if (stay && now !== null && stay[0] < now) block('stay_in_past');
  if (!integer(q.overnightGuests, 1)) ask('invalid_guest_count');
  if (!integer(p.maxOvernightGuests, 1)) ask('overnight_capacity_unknown');
  else if (integer(q.overnightGuests, 1) && q.overnightGuests > p.maxOvernightGuests) block('overnight_capacity_exceeded');
  if (!integer(p.minNights, 1)) ask('minimum_stay_unknown');
  else if (stay && stay[1] - stay[0] < p.minNights) block('minimum_stay_not_met');

  // A calendar is a snapshot. An empty list is only meaningful with explicit coverage and a recent check.
  const coverage = obj(c) && period(c.coverageStart, c.coverageEnd);
  const checked = obj(c) ? day(c.checkedOn) : null;
  const recent = now !== null && checked !== null && checked <= now &&
    integer(p.maxCalendarAgeDays, 0, 30) && now - checked <= p.maxCalendarAgeDays;
  if (!coverage || !stay || stay[0] < coverage[0] || stay[1] > coverage[1]) ask('calendar_coverage_unknown');
  if (!recent) ask('calendar_freshness_unknown');
  if (!Array.isArray(c?.busy)) ask('calendar_blocks_unknown');
  else for (const entry of c.busy) {
    const b = obj(entry) && period(entry.start, entry.end);
    if (!b) { ask('invalid_calendar_block'); continue; }
    if (stay && overlaps(stay, b)) {
      if (recent && coverage && stay[0] >= coverage[0] && stay[1] <= coverage[1]) block('calendar_conflict');
      else ask('possible_calendar_conflict');
    }
  }

  if (q.event === null) return result(); // explicitly no event
  if (!obj(q.event)) { ask('event_intent_unknown'); return result(); }
  const e = q.event, rules = p.eventRules;
  if (!obj(rules)) { ask('event_rules_unknown'); return result(); }
  if (rules.allowed === false) block('events_not_allowed');
  else if (rules.allowed !== true) ask('event_permission_unknown');
  const eventDate = day(e.date);
  if (eventDate === null) ask('event_date_unknown');
  else if (stay && (eventDate < stay[0] || eventDate >= stay[1])) block('event_outside_stay');
  if (!integer(e.totalGuests, 1)) ask('event_guest_count_unknown');
  else {
    if (integer(q.overnightGuests, 1) && e.totalGuests < q.overnightGuests) ask('inconsistent_guest_counts');
    if (!integer(rules.maxEventGuests, 1)) ask('event_capacity_unknown');
    else if (e.totalGuests > rules.maxEventGuests) block('event_capacity_exceeded');
    if (integer(q.overnightGuests, 1) && e.totalGuests > q.overnightGuests) {
      if (rules.outsideGuestsAllowed === false) block('outside_guests_not_allowed');
      else if (rules.outsideGuestsAllowed !== true) ask('outside_guest_permission_unknown');
    }
  }
  if (e.externalCaterer === true) {
    if (rules.externalCatererAllowed === false) block('external_caterer_not_allowed');
    else if (rules.externalCatererAllowed !== true) ask('caterer_permission_unknown');
  } else if (e.externalCaterer !== false) ask('caterer_requirement_unknown');
  if (e.amplifiedMusic === true) {
    if (rules.amplifiedMusicAllowed === false) block('amplified_music_not_allowed');
    else if (rules.amplifiedMusicAllowed !== true) ask('music_permission_unknown');
    // Minutes since noon on the event date; 22:00 = 600, next day 01:00 = 780.
    if (!integer(e.musicEndMinutes, 0, 1439) || !integer(rules.musicCutoffMinutes, 0, 1439)) ask('music_cutoff_unknown');
    else if (e.musicEndMinutes > rules.musicCutoffMinutes) block('music_cutoff_exceeded');
  } else if (e.amplifiedMusic !== false) ask('music_requirement_unknown');
  return result();
}
