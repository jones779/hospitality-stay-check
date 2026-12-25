import fs from 'node:fs';
import assert from 'node:assert/strict';
const engine = fs.readFileSync(new URL('../src/index.js',import.meta.url),'utf8').replace(/^export function checkStay/m,'function checkStay');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hospitality Stay Check · Demo</title>
<style>
:root{color-scheme:light;--ink:#1d2b2b;--muted:#5e706c;--border:#dae4df;--accent:#176c61;--paper:#f7f8f4}
*{box-sizing:border-box}body{font-family:system-ui,sans-serif;margin:0;background:var(--paper);color:var(--ink)}
main{max-width:960px;margin:auto;padding:clamp(20px,5vw,54px)}h1{font-size:clamp(2rem,5vw,3.4rem);line-height:1.04;margin:.5em 0 .22em;letter-spacing:-.04em}p{line-height:1.55}.eyebrow{font-size:.76rem;letter-spacing:.14em;font-weight:bold;color:var(--accent)}.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:28px}
section{background:white;border:1px solid var(--border);border-radius:16px;padding:24px}h2{font-size:1.2rem;margin:0 0 12px}label{display:block;font-weight:600;font-size:.9rem;margin:12px 0 4px}input,select,button{font:inherit}input[type=date],input[type=number],select{width:100%;border:1px solid #bfcfca;border-radius:8px;padding:9px;background:white;color:var(--ink)}
.check{display:flex;align-items:center;gap:8px;font-weight:500}.muted{color:var(--muted);font-size:.88rem}button{background:var(--accent);color:white;border:0;border-radius:9px;padding:12px 16px;font-weight:bold;margin-top:18px;width:100%;cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #dd8e40;outline-offset:2px}.badge{display:inline-block;border-radius:999px;background:#edf4e9;color:#31592d;font-size:.86rem;font-weight:bold;padding:8px 12px}article{padding:18px;background:#f3f7f5;border-radius:12px;margin-top:16px}.blocked{background:#fbeae6;color:#852b18}.review{background:#fff3d8;color:#755300}.rule{border-bottom:1px solid var(--border);padding:8px 0}.rule:last-child{border:0}ul{padding-left:1.1em}.small{font-size:.76rem;color:var(--muted);margin-top:24px}@media(max-width:680px){.grid{grid-template-columns:1fr}section{padding:19px}}
</style></head><body><main>
<div class="eyebrow">HOSPITALITY / OPEN SOURCE PROTOTYPE / V0.2</div><h1>Could this stay work?</h1><p>Check a fictional villa inquiry before a host reviews it. No live inventory, booking, or customer data.</p>
<div class="grid"><section><h2>01 / Request</h2>
<form id="inquiry"><label for="arrival">Check-in</label><input id="arrival" type="date" value="2027-02-07" required>
<label for="departure">Check-out</label><input id="departure" type="date" value="2027-02-09" required>
<label for="guests">Overnight guests</label><input id="guests" type="number" min="1" max="1000" value="12" required>
<label class="check"><input type="checkbox" id="event" checked> Private event on check-in day</label>
<label for="total">Total event guests</label><input id="total" type="number" min="1" max="1000" value="34" required>
<label class="check"><input type="checkbox" id="caterer" checked> External caterer</label>
<label for="music">Amplified music</label><select id="music"><option value="none">None</option><option value="600">End at 22:00</option><option value="780" selected>End at 01:00 next day</option></select>
<label class="check"><input type="checkbox" id="stale"> Treat calendar as stale</label><button type="submit">Check request</button></form>
</section><section><h2>02 / Fictional venue rules</h2>
<div class="rule">Maximum 14 overnight guests, 40 event guests.</div><div class="rule">Minimum two nights.</div><div class="rule">Unavailable: Feb 5–7, 2027 (checkout day is free).</div><div class="rule">Outside guests and external catering allowed.</div><div class="rule">Amplified music ends at 22:00.</div>
<article aria-live="polite"><h2>Preflight result</h2><span id="status" class="badge">Checking</span><ul id="reasons"></ul><p class="muted">A matching request still requires an authorized host to confirm real availability and terms. No booking is made.</p></article></section></div>
<p class="small">Fictional snapshot dated 1 January 2027. Demonstration stays must be inside the sample coverage, before 1 March 2027. Runs in your browser with no network requests.</p>
</main><script>
${engine}
const get=id=>document.getElementById(id);
const explanation={
 invalid_stay_dates:'Choose a valid arrival and departure.',stay_in_past:'The arrival is before the snapshot.',
 calendar_conflict:'The requested nights overlap a blocked period.',possible_calendar_conflict:'A possible conflict needs calendar confirmation.',
 calendar_coverage_unknown:'The calendar does not cover all requested nights.',calendar_freshness_unknown:'The calendar needs an updated snapshot.',
 overnight_capacity_exceeded:'Too many overnight guests.',event_capacity_exceeded:'Too many event guests.',
 minimum_stay_not_met:'The request does not meet the two-night minimum.',music_cutoff_exceeded:'Requested music ends after 22:00.',
 inconsistent_guest_counts:'The event total is smaller than the overnight guest count.'};
function show(){
 const music=get('music').value;
 const result=checkStay({asOf:'2027-01-01',property:{maxOvernightGuests:14,minNights:2,maxCalendarAgeDays:1,
 eventRules:{allowed:true,maxEventGuests:40,outsideGuestsAllowed:true,externalCatererAllowed:true,amplifiedMusicAllowed:true,musicCutoffMinutes:600}},
 calendar:{checkedOn:get('stale').checked?'2026-12-28':'2027-01-01',coverageStart:'2027-01-01',coverageEnd:'2027-03-01',busy:[{start:'2027-02-05',end:'2027-02-07'}]},
 inquiry:{checkIn:get('arrival').value,checkOut:get('departure').value,overnightGuests:Number(get('guests').value),
 event:get('event').checked?{date:get('arrival').value,totalGuests:Number(get('total').value),externalCaterer:get('caterer').checked,
 amplifiedMusic:music!=='none',musicEndMinutes:Number(music)}:null}});
 const s=get('status');s.textContent={blocked:'Blocked',review:'Needs more information',eligible_for_review:'Eligible for host review'}[result.status];
 s.className='badge '+(result.status==='eligible_for_review'?'':result.status);
 const list=get('reasons');list.replaceChildren();
 const reasons=[...result.blocked,...result.review];if(!reasons.length)reasons.push('No mismatch in this sample.');
 for(const code of reasons){const li=document.createElement('li');li.textContent=explanation[code]||code.replaceAll('_',' ');list.append(li)}
}
get('inquiry').addEventListener('submit',e=>{e.preventDefault();show()});get('event').addEventListener('change',()=>{for(const id of ['total','caterer','music'])get(id).disabled=!get('event').checked;show()});show();
</script></body></html>
`;
const output=new URL('../demo.html',import.meta.url);
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(output,'utf8'),html,'Demo is out of sync');
else fs.writeFileSync(output,html);
