"use strict";

// Screen IDs are used in the HTML data-go attributes and the in-app Back trail.
const routes = {
  search: "01-search.html",
  listening: "01a-voice-entry.html",
  noMatch: "01b-no-match.html",
  destination: "02-destination.html",
  transport: "03-transport.html",
  pickup: "04-pickup.html",
  sharing: "05-trip-sharing.html",
  review: "06-review-ride.html",
  pending: "07-request-pending.html",
  failed: "07a-booking-failed.html",
  confirmed: "08-booking-confirmed.html",
  walking: "09-walking.html",
  blocked: "09a-sidewalk-blocked.html",
  alternative: "09b-alternative-route.html",
  paused: "09c-guidance-paused.html",
  arrivedWalk: "10-walking-arrival.html",
  arrived: "11-driver-arrived.html",
  call: "11a-pickup-call.html",
  meeting: "12-meeting-point.html",
  verify: "13-verify-driver.html",
  rejected: "13a-pickup-rejected.html",
  waiting: "14-awaiting-verification.html",
  matched: "15-pickup-confirmed.html",
  riding: "16-ride-in-progress.html",
  drop: "17-drop-off.html",
  done: "18-trip-complete.html",
  report: "19-report-obstacle.html",
  reportReview: "20-review-report.html",
  receipt: "21-report-received.html"
};
const el = id => document.getElementById(id);
const current = document.body.dataset.screen;
const rootUrl = new URL("../", location.href);
const transferKey = "hanoipath:d9:next:" + rootUrl.pathname;
const stateKey = "hanoipathD9Page";
const places = [
  // The cinema stays first for the existing ride and voice previews.
  {name: "Rạp Chiếu phim Quốc gia", address: "87 Láng Hạ, Hà Nội", entrance: "Main entrance", aliases: ["Trung tâm Chiếu phim Quốc gia", "National Cinema Center"],
    entranceCue: "From the drop-off point, follow the covered walkway to the main entrance doors. Stop beside the ticket counter."},
  {name: "Hanoi Opera House", address: "1 Trang Tien St", entrance: "Main entrance",
    entranceCue: "From the drop-off point, follow the paved forecourt to the main entrance steps. Stop beside the ticket office."},
  {name: "Opera House Hotel", address: "Hoan Kiem, Hanoi", entrance: "Hotel entrance",
    entranceCue: "From the drop-off point, continue under the portico to the hotel entrance. Stop at the reception desk."},
  {name: "D8", address: "Đại học Bách khoa Hà Nội", entrance: "Main entrance", aliases: ["Building D8", "Tòa D8", "Nhà D8"],
    demoWalk: {
      firstCue: "Demo route: leave D9 parking area and walk straight ahead for 35 m toward Hồ Tiền lake.",
      obstaclePlace: "South walkway under Hồ Tiền lake",
      obstruction: "Parked motorbikes and barriers block the path along the bottom edge of Hồ Tiền. Stop here.",
      alternative: "Return to the southeast corner and turn left onto the eastern lakeside path, keeping Hồ Tiền on your left. Walk 110 m north, turn left along the top of the lake for 70 m, then turn left again for 55 m until Building D8 is on your right.",
      alternativeMetres: "230 m",
      alternativeMinutes: 3,
      alternativeSafety: "Follows the wide pedestrian walkway around Hồ Tiền, keeping the lake edge on your left and away from street traffic."
    }}
];
const pickups = [
  {name:"Cổng Trần Đại Nghĩa", address:"Trần Đại Nghĩa", metres:220, landmark:"the street side of Cổng Trần Đại Nghĩa", location:[21.0037,105.8473],
    report:"A rider reported parked motorbikes blocking the sidewalk beside the gate sign 10 minutes ago.",
    alternative:"Turn left at the courtyard, pass the security booth, then follow the pedestrian path to the same gate. 320 m from D9.",
    alternativeMetres:"320 m", alternativeMinutes:4,
    alternativeSafety:"Passes the security booth on the pedestrian path, away from traffic."},
  {name:"Cổng Parabol", address:"Giải Phóng", metres:380, landmark:"the street side of Cổng Parabol", location:[21.0046,105.8436]},
  {name:"Cổng A", address:"Đại Cồ Việt", metres:620, landmark:"the street side of Cổng A on Đại Cồ Việt", location:[21.0083,105.8458]},
  {name:"Cổng B", address:"Đại Cồ Việt", metres:710, landmark:"the street side of Cổng B on Đại Cồ Việt", location:[21.0086,105.8478]},
  {name:"Cổng Trần Đại Nghĩa (HUST Entrance)", address:"Trần Đại Nghĩa, Đại học Bách khoa Hà Nội", metres:250,
    landmark:"the sidewalk edge inside Cổng Trần Đại Nghĩa", location:[21.0056,105.8473],
    steps:[
      {direction:"Ahead", phase:"Start walking", icon:"↑", now:"Leave D9 parking area and walk straight ahead for about 50 m toward the north-south campus walkway, passing the International Training building on your right.", next:"At the path junction ahead, prepare to turn left.", landmark:"Walkway beside D9"},
      {direction:"Turn left", phase:"Keep going", icon:"↰", now:"Turn left onto the north-south pedestrian walkway, keeping Tạ Quang Bửu Library on your left. Walk straight ahead for about 105 m.", next:"At the main cross-walkway ahead, prepare to turn right toward the street.", landmark:"Tạ Quang Bửu Library east side"},
      {direction:"Turn right", phase:"Approaching", icon:"↱", now:"Turn right onto the wide east-west campus walkway toward Trần Đại Nghĩa street, keeping the School of Electrical Engineering on your left. Walk ahead for about 95 m.", next:"Listen for street traffic ahead. Slow down as you approach Cổng Trần Đại Nghĩa.", landmark:"East-west campus walkway"},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at the sidewalk edge inside Cổng Trần Đại Nghĩa, the HUST entrance pickup point.", next:"Stop before the street curb and confirm only if you recognize the gate area.", landmark:"Cổng Trần Đại Nghĩa (HUST Entrance)", arrival:true}
    ]}
];
function newTrip() {
  return {query:"", place:null, service:"", pickup:null, shared:false,
    note:"Please say your name and plate when you arrive.", walking:"", detour:false,
    pauseReason:"", lastCue:"", walkStep:0,
    reportPlace:"", barrier:"Parked motorbikes", counts:false, riderOK:false, driverOK:false,
    callFrom:"arrived", reportReturn:"walking"};
}
function previewTrip() {
  const sample = newTrip();
  if (current !== "search") {
    Object.assign(sample,{place:places[0],query:places[0].name,service:"Taxi",pickup:0,walking:"pickup"});
    if (current === "noMatch") sample.query="Unknown place";
    if (current === "waiting") sample.riderOK=true;
    sample.reportPlace=pickups[0].name;
  }
  return sample;
}
function readPageState() {
  // Consume a handoff only on the intended navigation. history.state handles reload and browser Back.
  let next;
  try {
    next=JSON.parse(sessionStorage.getItem(transferKey));
    sessionStorage.removeItem(transferKey);
  } catch {}
  if (next && next.screen===current) return next;
  const saved=history.state?.[stateKey];
  return saved?.screen===current ? saved : {trip:previewTrip(),trail:[],reviewEdit:null};
}
const initial = readPageState();
let trip = initial.trip, trail = initial.trail, reviewEdit = initial.reviewEdit;
function snapshot() {return {screen:current,trip,trail,reviewEdit};}
function remember() {
  try {history.replaceState({[stateKey]:snapshot()},"");} catch {}
}
window.addEventListener("pagehide",remember);
// Save edits while the document is active. Some browsers ignore history writes on pagehide.
document.addEventListener("input",remember);
document.addEventListener("click",remember);
function navigate(screen, nextTrail, nextTrip=trip, nextEdit=reviewEdit) {
  const target=routes[screen];
  if (!target) throw new Error("Unknown screen: "+screen);
  const handoff={screen,trip:nextTrip,trail:nextTrail,reviewEdit:nextEdit};
  try {sessionStorage.setItem(transferKey,JSON.stringify(handoff));}
  catch {el("status").textContent="Allow session storage to keep trip choices between pages.";return;}
  location.assign(new URL("screens/"+target,rootUrl).href);
}
function go(screen){navigate(screen,[...trail,current]);}
function boundary(screen){navigate(screen,[]);}
function back(){
  if(reviewEdit && !trail.length){returnToReview(false);return;}
  navigate(trail.at(-1)||"search",trail.slice(0,-1));
}
function editFromReview(screen){
  const draft={...trip};
  if(screen==="search")draft.query=displayName();
  navigate(screen,[],draft,{original:trip,trail});
}
function returnToReview(save){navigate("review",reviewEdit.trail,save?trip:reviewEdit.original,null);}
function completeSetting(screen){if(reviewEdit)returnToReview(true);else go(screen);}
function displayName(){return trip.place?.name || places[0].name;}
function normalize(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();}
function findPlace(text){return places.find(p=>[p.name,p.address,...(p.aliases || [])].some(value=>normalize(value).includes(text)));}
function pickup(){return pickups[trip.pickup];}
function walkTarget(){return trip.walking==="pickup"?pickup().name:displayName()+", "+trip.place.entrance;}
function pickupRoute(){return trip.walking === "pickup" ? pickup() : null;}
function campusWalk(){return trip.walking === "destination" ? trip.place?.demoWalk : null;}
function walkSteps(){
  if (trip.walking === "pickup") {
    const p=pickupRoute() || pickup();
    // A pickup may carry its own route. It has no obstruction, so detour steps
    // never apply to it; detours remain for pickups with a reported blockage.
    if (p.steps && !trip.detour) return p.steps;
    if (trip.detour) return [
      {direction:"Turn left", phase:"Turn now", icon:"↰", now:"Turn left at the courtyard, away from the blocked sidewalk.", next:"Pass the security booth, then continue on the pedestrian path to the same gate.", landmark:"Courtyard and security booth"},
      {direction:"Ahead", phase:"Keep going", icon:"↑", now:"Follow the pedestrian path toward "+p.name+". Keep the booth behind you.", next:"In about 320 m you will reach "+p.landmark+".", landmark:p.name},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are near "+p.landmark+".", next:"Stop when you recognize it. Confirm only if it matches.", landmark:p.landmark, arrival:true}
    ];
    return [
      {direction:"Ahead", phase:"Start walking", icon:"↑", now:"Leave D9 and turn toward "+p.name+".", next:"In about "+p.metres+" m you will reach the gate area.", landmark:p.name},
      {direction:"Approaching", phase:"Prepare", icon:"↑", now:"You are approaching "+p.name+".", next:"Slow down and listen for the gate and street. Prepare to stop at the street side.", landmark:p.name},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at the street side of "+p.name+".", next:"Stop at the sidewalk edge and confirm only if you recognize the landmark.", landmark:p.landmark, arrival:true}
    ];
  }
  const place=trip.place || places[0];
  const demo=place.demoWalk;
  if (trip.detour && demo) return [
    {direction:"Turn left", phase:"Turn now", icon:"↰", now:"Turn back to the lake corner and turn left onto the eastern lakeside path, keeping Hồ Tiền on your left. Walk ahead for about 110 m.", next:"At the northeast corner near Tạ Quang Bửu Library, prepare to turn left.", landmark:"East shore of Hồ Tiền"},
    {direction:"Turn left", phase:"Keep going", icon:"↰", now:"At the northeast corner of Hồ Tiền, turn left onto the north lakeside walkway, keeping the lake on your left. Follow it for about 70 m.", next:"At the northwest corner near Building D6, prepare to turn left.", landmark:"North shore of Hồ Tiền"},
    {direction:"Turn left", phase:"Approaching", icon:"↰", now:"At the northwest corner of Hồ Tiền, turn left onto the west lakeside path, keeping the lake on your left. Walk ahead for about 55 m.", next:"Slow down. Building D8 will be on your right.", landmark:"West shore of Hồ Tiền"},
    {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at "+place.name+", "+place.entrance+", on your right.", next:"Confirm only if you recognize the entrance.", landmark:place.name+", "+place.entrance, arrival:true}
  ];
  if (demo) return [
    {direction:"Ahead", phase:"Start walking", icon:"↑", now:demo.firstCue, next:"At the lakeside walkway, prepare to turn left.", landmark:"Walkway beside D9"},
    {direction:"Turn left", phase:"Keep going", icon:"↰", now:"Turn left onto the eastern lakeside path, keeping Hồ Tiền on your right. Walk straight ahead for about 60 m.", next:"At the southeast corner of the lake, turn right onto the path under Hồ Tiền.", landmark:"East shore of Hồ Tiền"},
    {direction:"Turn right", phase:"Prepare to stop", icon:"↱", now:"Turn right onto the path along the bottom edge of Hồ Tiền. Slow down and check the path ahead.", next:"Obstacle reported along the south edge of the lake.", landmark:"South edge of Hồ Tiền", reportable:true},
    {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at "+place.name+", "+place.entrance+".", next:"Confirm only if you recognize the entrance.", landmark:place.name+", "+place.entrance, arrival:true}
  ];
  return [
    {direction:"Ahead", phase:"Start walking", icon:"↑", now:place.entranceCue || "Continue on the pedestrian path toward "+walkTarget()+".", next:"Listen for the entrance and stop at a safe sidewalk point.", landmark:walkTarget()},
    {direction:"Approaching", phase:"Prepare to stop", icon:"↑", now:"You are approaching "+walkTarget()+".", next:"Slow down and prepare to confirm the entrance landmark.", landmark:walkTarget()},
    {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at "+walkTarget()+".", next:"Confirm only if you recognize it.", landmark:walkTarget(), arrival:true}
  ];
}
function walkStep(){const steps=walkSteps();return steps[Math.max(0,Math.min(trip.walkStep||0,steps.length-1))];}
function advanceWalkStep(){
  const steps=walkSteps(); const step=walkStep();
  if (step.reportable && !trip.detour) { alertBlocked(); return; }
  if (trip.walkStep < steps.length-1) {
    trip.walkStep++; trip.lastCue=values.cue(); remember();
    speak(values.direction()+". "+values.cue());
    if(typeof bindText==="function")bindText();
    const fill=document.getElementById("walk-progress-fill"); if(fill)fill.style.width=Math.round((trip.walkStep/(steps.length-1))*100)+"%";
    const arrive=document.getElementById("arrive-button");
    if(arrive){arrive.hidden=!walkStep().arrival; if(!arrive.hidden && arrive.dataset.go==="blocked"){arrive.dataset.go="arrivedWalk";}}
    const title=document.getElementById("title"); if(title)title.focus({preventScroll:true});
    return;
  }
  go("arrivedWalk");
}
function beginWalk(purpose){trip.walking=purpose;trip.detour=false;trip.pauseReason="";trip.lastCue="";trip.walkStep=0;if(pickupRoute()?.report)alertBlocked();else go("walking");}
function vehicleDetails(){return trip.service==="Motorbike taxi"?"Blue Honda Wave · plate 29-B1 123.45":"White taxi · plate 30A 245 18";}
const values={
  destination:displayName, query:()=>trip.query, service:()=>trip.service,
  addressAndEntrance:()=>trip.place.address+" · "+trip.place.entrance,
  destinationDetails:()=>displayName()+" · "+values.addressAndEntrance(),
  pickupName:()=>pickup().name, landmark:()=>pickup().landmark,
  pickupDetails:()=>pickup().name+" · "+pickup().address+" · "+pickup().metres+" m walk",
  serviceAndPickup:()=>trip.service+" · "+pickup().name,
  privacy:()=>trip.shared?"Shared for this ride":"Private for this ride",
  note:()=>trip.note||"No note", walkTarget,
  obstruction:()=>campusWalk()?.obstruction || pickupRoute()?.report || "A sidewalk obstruction has been reported ahead.",
  alternativeCue:()=>campusWalk()?.alternative || pickupRoute()?.alternative || "Follow the pedestrian side street toward "+walkTarget()+".",
  cue:()=>walkStep().now,
  direction:()=>walkStep().direction + (walkStep().phase ? ". " + walkStep().phase : ""),
  walkProgress:()=>{const steps=walkSteps(); return "Step "+((trip.walkStep||0)+1)+" of "+steps.length;},
  lastCue:()=>trip.lastCue || values.cue(),
  vehicle:vehicleDetails, driverAndVehicle:()=>"Nguyen Van An. "+vehicleDetails(),
  arrivedPlace:()=>displayName()+" · "+trip.place.entrance, dropDetails:()=>displayName()+". "+trip.place.address,
  barrier:()=>trip.barrier, reportPlace:()=>trip.reportPlace, reportedObstacle:()=>trip.barrier+" · "+trip.reportPlace
};
function bindText(){for(const n of document.querySelectorAll("[data-text]"))n.textContent=values[n.dataset.text]();}
function speak(message){
  if(window.hanoiGestures?.enabled){window.hanoiGestures.announce(message);return;}
  el("status").textContent="";
  requestAnimationFrame(()=>{el("status").textContent=message;});
}
// Browsers only allow audio to start inside a user gesture. Play the blocked
// alert on the screen that was clicked, then open 09a, so the alert is heard
// clearly before the screen reader announces the new screen.
let blockedAlertPending=false;
function playBlockedAlert(){
  try{navigator.vibrate?.([160,70,120]);}catch{}
  try{
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    const ctx=new AudioCtx();
    const start=()=>{
      [760,560].forEach((f,i)=>{
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f;g.gain.value=.09;
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime+i*.16);o.stop(ctx.currentTime+i*.16+.13);
      });
      setTimeout(()=>{try{ctx.close();}catch{}},700);
    };
    if(ctx.state==="suspended")ctx.resume().then(start).catch(()=>{});
    else start();
  }catch{}
}
function alertBlocked(){
  if(blockedAlertPending)return;
  blockedAlertPending=true;
  try{speechSynthesis.cancel();}catch{}
  const status=el("status");
  if(status)status.textContent="Blocked path reported. Opening guidance.";
  playBlockedAlert();
  setTimeout(()=>{blockedAlertPending=false;go("blocked");},450);
}
function notifyScreen(){document.dispatchEvent(new Event("hanoipath-screen"));}
const sharedActions={
  restart:()=>navigate("search",[],newTrip(),null),
  reject:()=>{trip.riderOK=false;trip.driverOK=false;go("rejected");},
  driverMatch:()=>{trip.driverOK=true;if(trip.riderOK)boundary("matched");else go("verify");},
  call:()=>{trip.callFrom=current;go("call");},
  pause:()=>{trip.pauseReason="manual";trip.lastCue=values.cue();go("paused");},
  stayPaused:()=>{trip.pauseReason="blocked";trip.lastCue=values.cue();go("paused");},
  report:()=>{trip.reportReturn=current;trip.reportPlace=current==="blocked" && campusWalk()?campusWalk().obstaclePlace:walkTarget();trip.barrier="Parked motorbikes";trip.counts=false;go("report");},
  returnToWalk:()=>go(trip.reportReturn)
};
document.addEventListener("click",event=>{
  const b=event.target.closest("button");
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.go)go(d.go);
  else if(d.boundary)boundary(d.boundary);
  else if(d.walk)beginWalk(d.walk);
  else if(d.say)speak(values[d.say]());
  else if(d.action)sharedActions[d.action]();
});
for(const input of document.querySelectorAll("[data-field]")){
  const key=input.dataset.field;
  input.value=trip[key];
  input.addEventListener("input",()=>{trip[key]=input.value;});
}
function navButton(text,action){
  const b=document.createElement("button");b.className="back";b.textContent=text;b.onclick=action;el("top").append(b);
}
if(trail.length||reviewEdit)navButton("‹ Back",back);
if(reviewEdit&&trail.length)navButton("Cancel edit",()=>returnToReview(false));
const ref=document.createElement("span");ref.className="screen-ref";
ref.textContent="Screen "+routes[current].split("-")[0];el("top").append(ref);
bindText();
remember();
el("title").focus({preventScroll:true});
