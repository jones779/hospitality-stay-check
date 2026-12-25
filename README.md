# Hospitality Stay Check (0.2.0)

Reusable JavaScript preflight for hospitality inquiry flows: validate a stay against a
property's calendar snapshot, overnight capacity and optional private-event rules.
An empty or stale calendar is **not** availability. A matching request still needs
human confirmation. This is a standalone original prototype, not a PMS, booking
engine, channel manager, chatbot or payment service.

- No dependencies, paid APIs, network requests, or guest names/contact details.
- Distinguishes blocked, review needed, and eligible for human review.
- Half-open local calendar periods: checkout is not an occupied night.
- Maintains separate overnight vs. event capacity, outside-guest access, catering and music permission.
- Fails closed on unknown or stale information; always reports bookingConfirmed: false.

## Run locally
Node.js 20 or later.
```sh
npm test
npm run demo
```
The demo uses entirely fictional dates, rooms and rules. Open `demo.html` directly in any modern browser for a visual demonstration. To rebuild after engine edits, use `npm run build:demo`.

## Integrate
```js
import { checkStay } from './src/index.js';
const result = checkStay({
 asOf: '2027-01-01', // property-local date at evaluation
 property: {maxOvernightGuests: 12, minNights: 2, maxCalendarAgeDays: 1},
 calendar: {checkedOn: '2027-01-01', coverageStart: '2027-01-01',
   coverageEnd:'2027-03-01', busy: []},
 inquiry: {checkIn:'2027-02-01',checkOut:'2027-02-03',overnightGuests: 8,event:null}
});
```
Only explicitly verified calendar coverage and freshness can be used. Dates must be
YYYY-MM-DD in the property's timezone. Calendar and rule data must come from a
trusted authorized source; this module cannot validate that provenance. An event is
explicitly absent only if event is null. See examples/demo.js for the optional event
fields. Music time uses minutes after local noon (22:00 = 600; next day 01:00 = 780).
This is a noon-to-noon convention; do not pass civil-clock minutes since midnight.

Use the result internally first. Never promise a property, schedule, rate, supplier
approval, or booking with this module alone. A real booking needs concurrent,
transactional reservation checks in the property system. Do not feed guest PII into
this module, and review all accessibility/legal/safety requirements independently.

## What's next
1. Obtain feedback from a real hospitality developer or operator on the schema.
2. Add adapters for real calendars with explicit sync/coverage status; authenticate
   and verify feed data rather than treating iCal as real-time inventory.
3. Document reliable date/time conventions and integration with common property systems.

## License

MIT (see LICENSE). This repository is independent of any commercial hospitality
business and contains only original sample code and fictional examples. The
package is marked private to prevent accidental publication to npm; the source
repository may be made public by the owner. See CONTRIBUTING.md for feedback and
contributions.

Version 0.2.0 is an early release candidate. Local tests were run; GitHub Actions
will run after upload but have not yet been observed. No adoption or external
usage is claimed.
