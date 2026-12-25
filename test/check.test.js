import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkStay } from '../src/index.js';
const fixture = () => ({
  asOf:'2027-01-01',
  property:{maxOvernightGuests:14,minNights:2,maxCalendarAgeDays:1,
    eventRules:{allowed:true,maxEventGuests:40,outsideGuestsAllowed:true,
      externalCatererAllowed:true,amplifiedMusicAllowed:true,musicCutoffMinutes:600}},
  calendar:{checkedOn:'2027-01-01',coverageStart:'2027-01-01',coverageEnd:'2027-03-01',
    busy:[{start:'2027-02-05',end:'2027-02-07'}]},
  inquiry:{checkIn:'2027-02-07',checkOut:'2027-02-09',overnightGuests:12,
    event:{date:'2027-02-07',totalGuests:34,externalCaterer:true,amplifiedMusic:true,musicEndMinutes:600}}
});
const cases=[
 ['same-day turnover allowed',()=>{},'eligible_for_review'],
 ['overlapping booked nights',f=>{f.inquiry.checkIn='2027-02-06'},'blocked','calendar_conflict'],
 ['invalid date',f=>{f.inquiry.checkIn='2027-02-30'},'review','invalid_stay_dates'],
 ['reversed range',f=>{f.inquiry.checkOut='2027-02-06'},'review','invalid_stay_dates'],
 ['stale dates',f=>{f.calendar.checkedOn='2026-12-28'},'review','calendar_freshness_unknown'],
 ['future check date',f=>{f.calendar.checkedOn='2027-01-02'},'review','calendar_freshness_unknown'],
 ['coverage gap',f=>{f.calendar.coverageEnd='2027-02-08'},'review','calendar_coverage_unknown'],
 ['missing calendar',f=>{delete f.calendar},'review','calendar_blocks_unknown'],
 ['invalid block',f=>{f.calendar.busy.push({start:'x',end:'y'})},'review','invalid_calendar_block'],
 ['capacity exceeded',f=>{f.inquiry.overnightGuests=15},'blocked','overnight_capacity_exceeded'],
 ['minimum stay',f=>{f.property.minNights=3},'blocked','minimum_stay_not_met'],
 ['event cutoff exceeded',f=>{f.inquiry.event.musicEndMinutes=780},'blocked','music_cutoff_exceeded'],
 ['unknown music cutoff',f=>{delete f.property.eventRules.musicCutoffMinutes},'review','music_cutoff_unknown'],
 ['outside guests refused',f=>{f.property.eventRules.outsideGuestsAllowed=false},'blocked','outside_guests_not_allowed'],
 ['unknown caterer rules',f=>{delete f.property.eventRules.externalCatererAllowed},'review','caterer_permission_unknown'],
 ['event outside stay',f=>{f.inquiry.event.date='2027-02-09'},'blocked','event_outside_stay'],
 ['no event explicit',f=>{f.inquiry.event=null;delete f.property.eventRules},'eligible_for_review'],
 ['event intent missing',f=>{delete f.inquiry.event},'review','event_intent_unknown'],
 ['not a booking',()=>{},'eligible_for_review'],
 ['event size exceeded',f=>{f.inquiry.event.totalGuests=41},'blocked','event_capacity_exceeded'],
 ['blocked event',f=>{f.property.eventRules.allowed=false},'blocked','events_not_allowed'],
 ['stale conflict review',f=>{f.calendar.checkedOn='2026-12-28';f.inquiry.checkIn='2027-02-06'},'review','possible_calendar_conflict']
];
for(const [name,change,status,reason] of cases) test(name,()=>{
 const input=fixture();change(input);const before=JSON.stringify(input),out=checkStay(input);
 assert.equal(out.status,status);assert.equal(out.bookingConfirmed,false);assert.equal(JSON.stringify(input),before);
 if(reason)assert.ok([...out.blocked,...out.review].includes(reason));
});
test('malformed input fails safely',()=>{assert.equal(checkStay(null).status,'review')});
