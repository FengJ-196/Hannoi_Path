"use strict";

// Screen IDs are used in the HTML data-go attributes and the in-app Back trail.
const routes = {
  search: "01-search.html",
  noMatch: "01b-no-match.html",
  destination: "02-destination.html",
  transport: "03-transport.html",
  pickup: "04-pickup.html",
  sharing: "05-trip-sharing.html",
  review: "06-review-ride.html",
  pending: "07-request-pending.html",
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
  reportBlind: "19b-blind-obstacle-report.html",
  locationSearch: "19a-non-blind-location-search.html",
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
      {direction:"Ahead", phase:"Start walking", icon:"↑", now:"Leave D9 parking area and walk straight ahead for about 50 m toward the north-south campus walkway.", next:"At the path junction ahead, prepare to turn left.", landmark:"Walkway beside D9"},
      {direction:"Turn left", phase:"Keep going", icon:"↰", now:"Turn left onto the north-south pedestrian walkway, keeping Tạ Quang Bửu Library on your left. Walk straight ahead for about 105 m.", next:"At the main cross-walkway ahead, prepare to turn right toward the street.", landmark:"Tạ Quang Bửu Library east side"},
      {direction:"Turn right", phase:"Approaching", icon:"↱", now:"Turn right onto the wide east-west campus walkway toward Trần Đại Nghĩa street. Walk ahead for about 95 m.", next:"Listen for street traffic ahead. Slow down as you approach Cổng Trần Đại Nghĩa.", landmark:"East-west campus walkway"},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at the sidewalk edge inside Cổng Trần Đại Nghĩa, the HUST entrance pickup point.", next:"Stop before the street curb and confirm only if you recognize the gate area.", landmark:"Cổng Trần Đại Nghĩa (HUST Entrance)", arrival:true}
    ]}
];
function newTrip() {
  return {query:"", place:null, service:"", pickup:null, shared:false,
    note:"", walking:"", detour:false,
    pauseReason:"", lastCue:"", walkStep:0,
    reportPlace:"", barrier:"Parked motorbikes", reportDetails:"", voiceSeconds:0, counts:false, riderOK:false, driverOK:false,
    callFrom:"arrived", reportReturn:"walking",
    meetingSpot:"", meetingMove:"", pickupChanged:false, callUnresolved:false, incomingCall:false, rejectSource:""};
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
  if (current==="blocked" && trail.at(-1)==="walking") {
    navigate("paused",trail.slice(0,-1));
    return;
  }
  if(reviewEdit && !trail.length){returnToReview(false);return;}
  navigate(trail.at(-1)||"search",trail.slice(0,-1));
}
function editFromReview(screen){
  const draft={...trip};
  if(screen==="search")draft.query=displayName();
  navigate(screen,[],draft,{original:trip,trail,screen});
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
function reportLocation(){
  const blocked = current === "blocked" || current === "alternative" ||
    trip.pauseReason === "blocked" || trip.pauseReason === "declined";
  if (blocked) return campusWalk()?.obstaclePlace || pickupRoute()?.landmark || walkTarget();
  return walkStep().landmark || walkTarget();
}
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
  const demo=campusWalk();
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

    return;
  }
  go("arrivedWalk");
}
function beginWalk(purpose){trip.walking=purpose;trip.detour=false;trip.pauseReason="";trip.lastCue="";trip.walkStep=0;if(pickupRoute()?.report)alertBlocked();else go("walking");}
function vehicleType(){return trip.service==="Motorbike taxi"?"Blue Honda Wave":"White taxi";}
function plateNumber(){return trip.service==="Motorbike taxi"?"29-B1 123.45":"30A 245 18";}
function vehicleDetails(){return vehicleType()+" · plate "+plateNumber();}
function meetingSpotText(){return trip.meetingSpot || pickup().landmark;}
const values={
  destination:displayName, query:()=>trip.query, service:()=>trip.service,
  addressAndEntrance:()=>trip.place.address+" · "+trip.place.entrance,
  destinationDetails:()=>displayName()+" · "+values.addressAndEntrance(),
  pickupName:()=>pickup().name, landmark:()=>pickup().landmark,
  pickupDetails:()=>pickup().name+" · "+pickup().address+" · "+pickup().metres+" m walk",
  serviceAndPickup:()=>trip.service+" · "+pickup().name,
  privacy:()=>trip.shared?"Shared after a driver accepts":"Private",
  note:()=>trip.note.trim()||"No note", walkTarget,
  obstruction:()=>campusWalk()?.obstruction || pickupRoute()?.report || "A sidewalk obstruction has been reported ahead.",
  alternativeCue:()=>campusWalk()?.alternative || pickupRoute()?.alternative || "Follow the pedestrian side street toward "+walkTarget()+".",
  cue:()=>walkStep().now,
  direction:()=>walkStep().direction + (walkStep().phase ? ". " + walkStep().phase : ""),
  walkProgress:()=>{const steps=walkSteps(); return "Step "+((trip.walkStep||0)+1)+" of "+steps.length;},
  lastCue:()=>trip.lastCue || values.cue(),
  driverName:()=>"Nguyen Van An", vehicleType, plate:plateNumber,
  vehicle:vehicleDetails, driverAndVehicle:()=>"Nguyen Van An. "+vehicleDetails(),
  driverFullDetails:()=>"Driver Nguyen Van An. "+vehicleDetails()+". Pickup spot: "+meetingSpotText()+".",
  meetingSpot:meetingSpotText,
  meetingMove:()=>trip.meetingMove || ("Both meet at "+pickup().landmark+"."),
  arrivalRequest:()=>"Please say your name and plate number when you arrive.",
  driverViewNote:()=>[values.arrivalRequest(), trip.note.trim()].filter(Boolean).join(" "),
  arrivedPlace:()=>displayName()+" · "+trip.place.entrance, dropDetails:()=>displayName()+". "+trip.place.address+", "+trip.place.entrance,
  barrier:()=>trip.barrier, reportPlace:()=>trip.reportPlace, reportedObstacle:()=>trip.barrier+" · "+trip.reportPlace
};
function bindText(){for(const n of document.querySelectorAll("[data-text]"))n.textContent=values[n.dataset.text]();}
function speak(message){
  if(window.hanoiGestures?.enabled){window.hanoiGestures.announce(message);return;}
  if(window.speechSynthesis && window.SpeechSynthesisUtterance){
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(message);
    utterance.lang="en";
    speechSynthesis.speak(utterance);
    return;
  }
  el("status").textContent="";
  requestAnimationFrame(()=>{el("status").textContent=message;});
}
// Browsers only allow audio to start inside a user gesture. Play the blocked
// alert on the screen that was clicked, then open 09a, so the alert is heard
// clearly before the screen reader announces the new screen.
let blockedAlertPending=false;
function playBlockedAlert(vibrate = true){
  if (vibrate) {
    try { navigator.vibrate?.([160,70,120]); } catch {}
  }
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
  trip.pauseReason="blocked";
  trip.lastCue=values.cue();
  remember();
  try{speechSynthesis.cancel();}catch{}
  const status=el("status");
  if(status)status.textContent="Blocked path reported. Opening guidance.";
  playBlockedAlert();
  setTimeout(()=>{blockedAlertPending=false;go("blocked");},450);
}
// Flow 4 sound design. Each cue means one thing, is shorter than 0.5 s and is played before any speech,
// so it never covers TalkBack or traffic for long (H2). Sounds only follow a tap, as browsers require.
const cues={
  sent:   {tones:[[880,.07]],              vibrate:[40]},          // request sent
  success:{tones:[[660,.15],[880,.2]],     vibrate:[120,80,120]},  // pop-up: ride booked (rising)
  failure:{tones:[[392,.15],[262,.3]],     vibrate:[400]},         // pop-up: no driver available (falling, longer)
  close:  {tones:[[523,.05]],              vibrate:[]}             // pop-up closed / request cancelled
};
function playCue(name){
  const cue=cues[name];
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)();let t=ctx.currentTime;
    for(const [f,d] of cue.tones){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;
      g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
      o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d);t+=d+.04;}
  }catch{}
  if(cue.vibrate.length){try{navigator.vibrate?.(cue.vibrate);}catch{}showVibration();}
}
// Flow 4 demo: the laptop cannot vibrate, so the phone frame shakes and says so.
function showVibration(){
  const phone=document.querySelector(".phone"),bar=document.querySelector(".statusbar");
  if(!phone||!bar||bar.querySelector(".vibration-cue"))return;
  const tag=document.createElement("span");tag.className="vibration-cue";tag.setAttribute("aria-hidden","true");
  tag.textContent="Phone vibrates";bar.insertBefore(tag,bar.lastElementChild);phone.classList.add("vibrating");
  setTimeout(()=>{phone.classList.remove("vibrating");tag.remove();},1600);
}
function playEarcon(freqs,pattern=[160]){
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(Ctx){
      const ctx=new Ctx();
      freqs.forEach((f,i)=>{
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f;g.gain.value=.12;
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime+i*.18);
        o.stop(ctx.currentTime+i*.18+.14);
      });
      setTimeout(()=>ctx.close?.(),freqs.length*220+220);
    }
  }catch{}
  try{navigator.vibrate?.(pattern);}catch{}
}
function notifyTransition(screen,freqs,useBoundary=false){
  for(const b of document.querySelectorAll(".phone button,.demo-events button"))b.disabled=true;
  playEarcon(freqs,freqs.length>1?[120,70,120]:[320]);
  trip.vibrate=true;
  const delay=Math.max(520,freqs.length*180+180);
  setTimeout(()=>useBoundary?boundary(screen):go(screen),delay);
}
function notifyScreen(){document.dispatchEvent(new Event("hanoipath-screen"));}
const sharedActions={
  restart:()=>navigate("search",[],newTrip(),null),
  reject:()=>{trip.riderOK=false;trip.driverOK=false;trip.rejectSource=current==="waiting"?"driver":"rider";notifyTransition("rejected",[240]);},
  driverMatch:()=>{trip.driverOK=true;if(trip.riderOK)notifyTransition("matched",[523,659],true);else notifyTransition("verify",[587,784]);},
  call:()=>{trip.callFrom=current;trip.incomingCall=false;notifyTransition("call",[440,554]);},
  pause:()=>{trip.pauseReason="manual";trip.lastCue=values.cue();go("paused");},
  stayPaused:()=>{trip.pauseReason="blocked";trip.lastCue=values.cue();go("paused");},
  report:()=>{
    trip.reportReturn=current;
    trip.reportPlace=reportLocation();
    trip.barrier="Parked motorbikes";
    trip.reportDetails="";
    trip.voiceSeconds=0;
    trip.counts=false;
    go("reportBlind");
  },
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
  input.value=trip[key]??"";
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
