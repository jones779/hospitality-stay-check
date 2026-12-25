import { checkStay } from '../src/index.js';
// Fictional venue and inquiry. No guest identity or real inventory.
export const sample = {
  asOf: '2027-01-01',
  property: {maxOvernightGuests: 14, minNights: 2, maxCalendarAgeDays: 1,
    eventRules: {allowed: true, maxEventGuests: 40, outsideGuestsAllowed: true,
      externalCatererAllowed: true, amplifiedMusicAllowed: true, musicCutoffMinutes: 600}},
  calendar: {checkedOn: '2027-01-01', coverageStart: '2027-01-01', coverageEnd: '2027-03-01',
    busy: [{start: '2027-02-05', end: '2027-02-07'}]},
  inquiry: {checkIn: '2027-02-07', checkOut: '2027-02-09', overnightGuests: 12,
    event: {date: '2027-02-07', totalGuests: 34, externalCaterer: true,
      amplifiedMusic: true, musicEndMinutes: 780}}
};
console.log('Late DJ:', checkStay(sample));
console.log('Earlier music:', checkStay({...sample, inquiry:{...sample.inquiry,
  event:{...sample.inquiry.event, musicEndMinutes:600}}}));
