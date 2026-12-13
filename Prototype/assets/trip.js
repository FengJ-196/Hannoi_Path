"use strict";

// Screen IDs are used in the HTML data-go attributes and the in-app Back trail.
const routes = {
  search: "01-search.html",
  destination: "02-destination.html",
  transport: "03-transport.html",
  pickup: "04-pickup.html",
  sharing: "05-trip-sharing.html",
  review: "06-review-ride.html",
  pending: "07-request-pending.html",
  walking: "09-walking.html",
  arrived: "11-driver-arrived.html",
  confirm: "11a-driver-check.html",
  call: "11b-pickup-call.html",
  matched: "15-pickup-confirmed.html",
  done: "18-trip-complete.html",
  report: "19-report-obstacle.html"
};
const el = id => document.getElementById(id);
// Only feedback choices persist between trips. No locations or rider details.
const feedbackPrefs = {contrast:false, voice:true, vibration:true};
function loadFeedbackPrefs(){
  try {
    const saved = JSON.parse(localStorage.getItem("hanoipath-feedback"));
    for (const key of Object.keys(feedbackPrefs)) {
      if (typeof saved?.[key] === "boolean") feedbackPrefs[key] = saved[key];
    }
  } catch { /* Use the current page's choices if storage is unavailable. */ }
}
loadFeedbackPrefs();
function setFeedbackPref(key, value){
  feedbackPrefs[key] = value;
  try { localStorage.setItem("hanoipath-feedback", JSON.stringify(feedbackPrefs)); } catch {}
  if (key === "voice" && !value && !window.hanoiGestures?.enabled) window.speechSynthesis?.cancel();
  if (key === "vibration" && !value) {
    try { navigator.vibrate?.(0); } catch {}
    document.querySelector(".vibration-cue")?.remove();
    document.querySelector(".phone").classList.remove("vibrating");
  }
}
const current = document.body.dataset.screen;
const rootUrl = new URL("../", location.href);
const transferKey = "hanoipath:d9:next:" + rootUrl.pathname;
const stateKey = "hanoipathD9Page";
// Offline walking estimates from the D7–D9 parking area. See README for the route query.
const cinemaTerms = ["rạp chiếu phim", "rạp phim", "cinema", "movie theater"];
const places = [
  // The cinema stays first for the existing ride and voice previews.
  {name: "Rạp Chiếu phim Quốc gia", address: "87 Láng Hạ, Hà Nội", entrance: "Main entrance", walkMetres:3923,
    aliases: [...cinemaTerms, "Trung tâm Chiếu phim Quốc gia", "National Cinema Center"],
    entranceCue: "From the drop-off point, follow the covered walkway to the main entrance doors. Stop beside the ticket counter."},
  {name: "CGV Vincom Bà Triệu", address: "191 Bà Triệu, Hà Nội", entrance: "Vincom Center entrance", walkMetres:1335,
    aliases: [...cinemaTerms, "CGV Bà Triệu"]},
  {name: "BHD Star Phạm Ngọc Thạch", address: "2 Phạm Ngọc Thạch, Hà Nội", entrance: "Vincom Center entrance", walkMetres:1698,
    aliases: [...cinemaTerms, "BHD Phạm Ngọc Thạch"]},
  {name: "CGV Vincom Times City", address: "458 Minh Khai, Hà Nội", entrance: "Vincom Mega Mall entrance", walkMetres:3822,
    aliases: [...cinemaTerms, "CGV Times City"]},
  {name: "Hanoi Opera House", address: "1 Trang Tien St", entrance: "Main entrance", walkMetres:3241,
    entranceCue: "From the drop-off point, follow the paved forecourt to the main entrance steps. Stop beside the ticket office."},
  {name: "Hotel de l'Opera Hanoi", address: "29 Tràng Tiền, Hà Nội", entrance: "Hotel entrance", walkMetres:3227,
    aliases: ["Opera House Hotel"],
    entranceCue: "From the drop-off point, continue under the portico to the hotel entrance. Stop at the reception desk."},
  {name: "D8", address: "Đại học Bách khoa Hà Nội", entrance: "Main entrance", walkMetres:315, aliases: ["Building D8", "Tòa D8", "Nhà D8"],
    demoWalk: {
      firstCue: "From D9 parking, walk straight for 35 m toward Hồ Tiền lake.",
      obstaclePlace: "South walkway under Hồ Tiền lake",
      obstruction: "Construction materials reported on the south walkway at Hồ Tiền.",
      detourLabel: "Via Hồ Tiền lake · 235 m from the southeast corner",
      alternative: "Follow the east shore of Hồ Tiền north. Turn left near the library, then left at D6 to reach D8. About 235 m from the southeast corner."
    }}
];
const pickups = [
  {name:"Cổng Trần Đại Nghĩa (HUST Entrance)", address:"Trần Đại Nghĩa, Đại học Bách khoa Hà Nội", metres:250,
    meetingLabel:"Inside gate · Sidewalk edge",
    landmark:"the sidewalk edge inside Cổng Trần Đại Nghĩa", location:[21.0049842,105.8455097],
    steps:[
      {direction:"Ahead", phase:"Start walking", icon:"↑", metres:50, now:"Leave D9 parking area and walk straight ahead for about 50 m toward the north-south campus walkway.", next:"At the path junction ahead, prepare to turn left.", landmark:"Walkway beside D9"},
      {direction:"Turn left", phase:"Keep going", icon:"↰", metres:105, now:"Turn left onto the north-south pedestrian walkway, keeping Tạ Quang Bửu Library on your left. Walk straight ahead for about 105 m.", next:"At the main cross-walkway ahead, prepare to turn right toward the street.", landmark:"Tạ Quang Bửu Library east side"},
      {direction:"Turn right", phase:"Approaching", icon:"↱", metres:95, now:"Turn right onto the wide east-west campus walkway toward Trần Đại Nghĩa street. Walk ahead for about 95 m.", next:"Listen for street traffic ahead. Slow down as you approach Cổng Trần Đại Nghĩa.", landmark:"East-west campus walkway"},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at the sidewalk edge inside Cổng Trần Đại Nghĩa, the HUST entrance pickup point.", next:"Stop before the street curb and confirm only if you recognize the gate area.", landmark:"Cổng Trần Đại Nghĩa (HUST Entrance)", arrival:true}
    ]},
  {name:"Cổng Parabol", address:"Giải Phóng", metres:380, landmark:"the street side of Cổng Parabol", location:[21.0050208,105.8416152],
    report:"Parked motorbikes reported on the sidewalk near Cổng Parabol.",
    detourLabel:"Via the courtyard · 420 m from D9",
    alternative:"Turn left at the courtyard and pass the security booth to reach Cổng Parabol on Giải Phóng. About 420 m from D9."},
  {name:"Cổng A", address:"Đại Cồ Việt", metres:620, landmark:"the street side of Cổng A on Đại Cồ Việt", location:[21.0083,105.8458]},
  {name:"Cổng B", address:"Đại Cồ Việt", metres:710, landmark:"the street side of Cổng B on Đại Cồ Việt", location:[21.0086,105.8478]}
];
function newTrip() {
  return {query:"", place:null, service:"", pickup:null, shared:false,
    note:"", walking:"", detour:false,
    pauseReason:"", walkStep:0, approaching:false,
    riderOK:false, driverOK:false,
    callFrom:"arrived", driverArrived:false,
    meetingAgreed:false, incomingCall:false};
}
function previewTrip(screen=current) {
  const sample = newTrip();
  if (screen !== "search") {
    Object.assign(sample,{place:places[0],query:places[0].name,service:"Taxi",pickup:0,walking:"pickup"});
    if (screen === "call")sample.driverArrived=true;
    if (screen === "confirm") Object.assign(sample,{driverArrived:true,driverOK:true});
    if (screen === "matched") Object.assign(sample,{driverArrived:true,riderOK:true,driverOK:true});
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
// Earlier drafts stored the inside Trần Đại Nghĩa pickup at index 4.
for (const draft of [initial.trip, initial.reviewEdit?.original]) {
  if (draft?.pickup === 4) draft.pickup = 0;
}
let trip = initial.trip, trail = initial.trail, reviewEdit = initial.reviewEdit;
function snapshot() {return {screen:current,trip,trail,reviewEdit};}
function remember() {
  try {history.replaceState({...history.state,[stateKey]:snapshot()},"");} catch {}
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
  const url = new URL("screens/"+target,rootUrl).href;
  if ((["done", "matched"].includes(current) && screen === "search") ||
      (current === "arrived" && (screen === "review" || screen === "search"))) location.replace(url);
  else location.assign(url);
}
function go(screen){navigate(screen,[...trail,current]);}
function boundary(screen){navigate(screen,[]);}
function returnToGuidance(){
  const walk = trail.lastIndexOf("walking");
  navigate("walking", walk < 0 ? trail : trail.slice(0, walk));
}
function back(){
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
function normalize(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().replace(/đ/g,"d");}
function findPlaces(query){
  const text = normalize(query).replace(/\s+/g, " ");
  if (!text) return [];
  return places.filter(place => {
    const terms = [place.name, place.address, ...(place.aliases || [])];
    if (terms.some(term => normalize(term).includes(text))) return true;
    const words = normalize(terms.join(" ")).split(/\s+/);
    return text.split(" ").every(word => words.includes(word));
  }).sort((a, b) => a.walkMetres - b.walkMetres);
}
function pickup(){return pickups[trip.pickup];}
function walkTarget(){return trip.walking==="pickup"?pickup().name:displayName()+", "+trip.place.entrance;}
function pickupRoute(){return trip.walking === "pickup" ? pickup() : null;}
function campusWalk(){return trip.walking === "destination" ? trip.place?.demoWalk : null;}
function cityWalk(){
  if(trip.walking!=="destination" || typeof hanoiRoutes==="undefined")return null;
  return hanoiRoutes[trip.place?.name];
}
function citySteps(route){
  const steps=route.map(([turn,metres,street],i)=>{
    if(i===route.length-1)return {
      direction:"Arrived area", icon:"●", arrival:true, landmark:displayName(),
      now:"You’re near "+displayName()+", "+trip.place.address+".",
      next:"Confirm only when you recognize the entrance."
    };
    const direction=turn==="straight"?"Ahead":turn.startsWith("slight")?"Bear "+turn.split(" ")[1]:
      turn.startsWith("sharp")?"Turn sharply "+turn.split(" ")[1]:"Turn "+turn;
    const action=direction==="Ahead"?"Continue straight":direction;
    const now=i===0?"Leave D9 and follow the campus path near "+street+" for "+metres+" m.":
      action+(street?" on "+street:"")+" and follow the path for "+metres+" m.";
    return {direction,metres,now,icon:turn.endsWith("left")?"↰":turn.endsWith("right")?"↱":"↑",
      landmark:i===0?"D9 parking area":street || "Junction toward "+displayName()};
  });
  for(let i=0;i<steps.length-1;i++)steps[i].next=steps[i+1].now;
  return steps;
}
function lakeDetourStart(){
  return trip.detourStart ?? 3;
}
function alternativeDescription(){
  if (trip.detour) return "";
  const route = campusWalk() || pickupRoute();
  if (!route?.alternative) return "";
  const backtrack = trip.blockageReached || (trip.approaching && walkStep().reportable)
    ? (campusWalk() ? "Return to the southeast corner of Hồ Tiền. " : "Return to the courtyard. ")
    : "";
  return backtrack + route.alternative + " Current sidewalk conditions are unknown.";
}
function acceptDetour(){
  if (!alternativeDescription() || blockedAlertPending) return false;
  // A rider approaching a turn is already past the previous waypoint.
  trip.detourApproach = trip.approaching;
  trip.detourStart = trip.walkStep + (trip.blockageReached || trip.approaching ? 1 : 0);
  trip.detour = true;
  trip.blockageReached = false;
  trip.followingOriginal = false;
  trip.pauseReason = "";
  trip.blockageNotice = "";
  trip.walkStep = 0;
  trip.approaching = false;
  remember();
  return true;
}
function lakeDetourCue(){
  const origin = lakeDetourStart();
  if (origin === 0) return "From D9 parking, walk to Hồ Tiền and turn right onto the eastern lakeside path.";
  if (origin === 1 && trip.detourApproach) return "Just ahead at Hồ Tiền, turn right onto the eastern lakeside path.";
  if (origin === 1) return "Turn right at Hồ Tiền and follow the eastern lakeside path north.";
  if (origin === 2) return "Turn around and follow the eastern lakeside path north, keeping Hồ Tiền on your left.";
  return "Turn back to the lake corner and turn left onto the eastern lakeside path, keeping Hồ Tiền on your left. Walk ahead for about 110 m.";
}
function isPathBlocked(){
  return trip.pauseReason === "blocked" || trip.pauseReason === "declined";
}
// Only an advance community report leaves an original approach to follow.
function canContinueOriginal(){
  return trip.pauseReason === "advance-report";
}
function reportLocation(){
  const step=walkStep();
  if(trip.approaching && !step.arrival){
    const next=walkSteps()[trip.walkStep+1];
    if(next?.landmark)return "Near "+next.landmark;
  }
  return step.landmark || walkTarget();
}
function walkSteps(){
  if (trip.walking === "pickup") {
    const p=pickupRoute() || pickup();
    if (p.steps && !trip.detour) return p.steps;
    if (p.report && !trip.detour) return [
      {direction:"Ahead", icon:"↑", now:"From D9, follow the campus walkway to the courtyard.", next:"Stop before the reported obstruction on the approach to "+p.name+".", landmark:"D9 parking area"},
      {direction:"Obstacle ahead", icon:"●", now:"At the courtyard, the reported obstruction is ahead toward "+p.name+".", next:"Stop before the reported spot.", landmark:"Approach to "+p.name, reportable:true}
    ];
    if (trip.detour) return [
      trip.detourStart === 2
        ? {direction:"Turn around", icon:"↶", now:"Return to the courtyard and take the pedestrian path to the security booth.", next:"Pass the booth to reach "+p.name+".", landmark:"Approach to "+p.name}
        : {direction:"Turn left", icon:"↰", now:"Turn left at the courtyard, away from the blocked sidewalk.", next:"Pass the security booth, then continue on the pedestrian path to the same gate.", landmark:"Courtyard and security booth"},
      {direction:"Ahead", phase:"Keep going", icon:"↑", now:"Follow the pedestrian path toward "+p.name+". Keep the booth behind you.", next:"Continue to "+p.landmark+".", landmark:"Pedestrian path past the security booth"},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are near "+p.landmark+".", next:"Stop when you recognize it. Confirm only if it matches.", landmark:p.landmark, arrival:true}
    ];
    return [
      {direction:"Ahead", phase:"Start walking", icon:"↑", now:"Leave D9 and turn toward "+p.name+".", next:"In about "+p.metres+" m you will reach the gate area.", landmark:"D9 parking area"},
      {direction:"Approaching", phase:"Prepare", icon:"↑", now:"You are approaching "+p.name+".", next:"Slow down and listen for the gate and street. Prepare to stop at the street side.", landmark:p.name},
      {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at the street side of "+p.name+".", next:"Stop at the sidewalk edge and confirm only if you recognize the landmark.", landmark:p.landmark, arrival:true}
    ];
  }
  const place=trip.place || places[0];
  if(cityWalk())return citySteps(cityWalk());
  const demo=campusWalk();
  if (trip.detour && demo) return [
    {direction:["Go straight","Turn right","Turn around","Turn back"][lakeDetourStart()],
      icon:["↑","↱","↶","↶"][lakeDetourStart()],
      now:lakeDetourCue(), next:"At the northeast corner near Tạ Quang Bửu Library, prepare to turn left.", landmark:"East shore of Hồ Tiền"},
    {direction:"Turn left", phase:"Keep going", icon:"↰", metres:70, now:"At the northeast corner of Hồ Tiền, turn left onto the north lakeside walkway, keeping the lake on your left. Follow it for about 70 m.", next:"At the northwest corner near Building D6, prepare to turn left.", landmark:"North shore of Hồ Tiền"},
    {direction:"Turn left", phase:"Approaching", icon:"↰", metres:55, now:"At the northwest corner of Hồ Tiền, turn left onto the west lakeside path, keeping the lake on your left. Walk ahead for about 55 m.", next:"Slow down. Building D8 will be on your right.", landmark:"West shore of Hồ Tiền"},
    {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at "+place.name+", "+place.entrance+", on your right.", next:"Confirm only if you recognize the entrance.", landmark:place.name+", "+place.entrance, arrival:true}
  ];
  if (demo) return [
    {direction:"Ahead", phase:"Start walking", icon:"↑", metres:35, now:demo.firstCue, next:"At the lakeside walkway, prepare to turn left.", landmark:"Walkway beside D9"},
    {direction:"Turn left", phase:"Keep going", icon:"↰", metres:60, now:"Turn left onto the eastern lakeside path, keeping Hồ Tiền on your right. Walk straight ahead for about 60 m.", next:"At the southeast corner of the lake, turn right onto the path under Hồ Tiền.", landmark:"East shore of Hồ Tiền"},
    {direction:"Turn right", phase:"Prepare to stop", icon:"↱", now:"Turn right onto the path along the bottom edge of Hồ Tiền.", next:"Stop before the reported obstacle on the south edge of the lake.", landmark:"South edge of Hồ Tiền", reportable:true},
    {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at "+place.name+", "+place.entrance+".", next:"Confirm only if you recognize the entrance.", landmark:place.name+", "+place.entrance, arrival:true}
  ];
  return [
    {direction:"Ahead", phase:"Start walking", icon:"↑", now:place.entranceCue || "Continue on the pedestrian path toward "+walkTarget()+".", next:"Listen for the entrance and stop at a safe sidewalk point.", landmark:trip.walking==="entrance" ? displayName()+" drop-off" : "D9 parking area"},
    {direction:"Approaching", phase:"Prepare to stop", icon:"↑", now:"You are approaching "+walkTarget()+".", next:"Slow down and prepare to confirm the entrance landmark.", landmark:walkTarget()},
    {direction:"Arrived area", phase:"Check landmark", icon:"●", now:"You are at "+walkTarget()+".", next:"Confirm only if you recognize it.", landmark:walkTarget(), arrival:true}
  ];
}
function walkStep(){const steps=walkSteps();return steps[Math.max(0,Math.min(trip.walkStep||0,steps.length-1))];}
function advanceWalkStep(){
  if (trip.pauseReason || blockedAlertPending) return;
  const steps=walkSteps(); const step=walkStep();
  if (step.arrival) return;
  trip.approaching = false;
  if (step.reportable && !trip.detour) { alertBlocked(true); return; }
  if (trip.walkStep < steps.length-1) {
    trip.walkStep++; remember();
    if (steps[trip.walkStep].arrival) {
      vibrate([90, 60, 90]);
    }
    speak(values.cue());
  }
}
function beginWalk(purpose){
  trip.walking = purpose;
  trip.detour = false;
  trip.detourStart = null;
  trip.detourApproach = false;
  trip.pauseReason = "";
  trip.blockageNotice = "";
  trip.blockageMessage = "";
  trip.blockageReached = false;
  trip.followingOriginal = false;
  trip.walkStep = 0;
  trip.approaching = false;
  if (pickupRoute()?.report) alertBlocked();
  else go("walking");
}
function vehicleType(){
  if(trip.replacement) return trip.service==="Motorbike taxi"?"Black Yamaha Sirius":"Silver taxi";
  return trip.service==="Motorbike taxi"?"Blue Honda Wave":"White taxi";
}
function plateNumber(){
  if(trip.replacement) return trip.service==="Motorbike taxi"?"29-C1 678.90":"30B 612 45";
  return trip.service==="Motorbike taxi"?"29-B1 123.45":"30A 245 18";
}
function vehicleDetails(){return vehicleType()+" · plate "+plateNumber();}
function meetingSpotText(){return pickup().landmark;}
const values={
  destination:displayName, query:()=>trip.query, service:()=>trip.service,
  address:()=>trip.place.address, entrance:()=>trip.place.entrance,
  addressAndEntrance:()=>trip.place.address+" · "+trip.place.entrance,
  destinationDetails:()=>displayName()+" · "+values.addressAndEntrance(),
  pickupName:()=>pickup().name, landmark:()=>pickup().landmark,
  pickupDetails:()=>pickup().name+" · "+pickup().address+" · "+pickup().metres+" m walk",
  serviceAndPickup:()=>trip.service+" · "+pickup().name,
  privacy:()=>trip.shared?"Shared after a driver accepts":"Private",
  note:()=>trip.note.trim()||"No note", walkTarget,
  obstruction:()=>{
    const message = trip.blockageMessage || campusWalk()?.obstruction || pickupRoute()?.report || "A sidewalk obstruction has been reported ahead.";
    return trip.blockageReached ? "Stop here. " + message : message;
  },
  cue:()=>{
    const step = walkStep();
    if (step.arrival) return step.now + " " + step.next;
    if (trip.approaching) return "Approaching. " + step.next;
    return step.now + " Next: " + step.next;
  },
  driverName:()=>trip.replacement?"Tran Minh Duc":"Nguyen Van An", vehicleType, plate:plateNumber,
  vehicle:vehicleDetails, driverAndVehicle:()=>values.driverName()+". "+vehicleDetails(),
  meetingSpot:meetingSpotText,
  arrivalRequest:()=>"Please say your name and plate number when you arrive.",
  driverViewNote:()=>[values.arrivalRequest(), trip.note.trim()].filter(Boolean).join(" "),
  arrivedPlace:()=>displayName()+" · "+trip.place.entrance, dropDetails:()=>displayName()+". "+trip.place.address+", "+trip.place.entrance,
  reportPlace:reportLocation
};
function bindText(){for(const n of document.querySelectorAll("[data-text]"))n.textContent=values[n.dataset.text]();}
function speak(message, requested = false){
  if(window.hanoiGestures?.enabled){window.hanoiGestures.announce(message);return;}
  if((requested || feedbackPrefs.voice) && window.speechSynthesis && window.SpeechSynthesisUtterance){
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(message);
    utterance.lang="en";
    speechSynthesis.speak(utterance);
    return;
  }
  el("status").textContent="";
  requestAnimationFrame(()=>{el("status").textContent=message;});
}
// Start the alert during the triggering gesture, before the spoken warning.
let blockedAlertPending=false;
function playBlockedAlert(){
  vibrate([160,70,120], false);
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
function alertBlocked(reached = false){
  if(blockedAlertPending)return;
  blockedAlertPending=true;
  trip.pauseReason = reached ? "blocked" : "advance-report";
  trip.blockageReached = reached;
  trip.blockageNotice = "warning";
  remember();
  try{speechSynthesis.cancel();}catch{}
  playBlockedAlert();
  if (current === "walking") {
    document.dispatchEvent(new Event("path-blocked"));
    blockedAlertPending = false;
  } else {
    setTimeout(()=>{blockedAlertPending=false;go("walking");},450);
  }
}
function submitReport({location,description}){
  if(!location || !description.trim())return;
  // Simulated receipt only. Keep free text out of trip snapshots and navigation history.
  trip.blockageMessage = "Obstacle reported here.";
  trip.blockageNotice = "reported";
  trip.pauseReason = "blocked";
  returnToGuidance();
}
// Flow 4 sound design. Each cue means one thing, is shorter than 0.5 s and is played before any speech,
// so it never covers TalkBack or traffic for long (H2). Sounds only follow a tap, as browsers require.
const cues={
  sent:   {tones:[[880,.07]],              vibrate:[40]},          // request sent
  success:{tones:[[660,.15],[880,.2]],     vibrate:[120,80,120]},  // ride booked (rising)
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
  if(cue.vibrate.length) vibrate(cue.vibrate);
}
function vibrate(pattern, preview = true){
  if(!feedbackPrefs.vibration) return;
  try { navigator.vibrate?.(pattern); } catch {}
  if(preview) showVibration();
}
// Flow 4 demo: the laptop cannot vibrate, so the phone frame shakes and says so.
function showVibration(){
  if(!feedbackPrefs.vibration) return;
  const phone=document.querySelector(".phone");
  if(!phone)return;
  clearTimeout(phone.vibrationTimer);
  let tag=phone.querySelector(".vibration-cue");
  if(!tag){
    tag=document.createElement("span");tag.className="vibration-cue";tag.setAttribute("aria-hidden","true");
    tag.textContent="Phone vibrates";phone.append(tag);
  }
  phone.classList.add("vibrating");
  phone.vibrationTimer=setTimeout(()=>{phone.classList.remove("vibrating");tag.remove();},1600);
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
  vibrate(pattern, false);
}
function notifyTransition(screen,freqs,useBoundary=false){
  for(const b of document.querySelectorAll(".phone button,.demo-events button"))b.disabled=true;
  playEarcon(freqs,freqs.length>1?[120,70,120]:[320]);
  trip.vibrate=true;
  const delay=Math.max(520,freqs.length*180+180);
  setTimeout(()=>useBoundary?boundary(screen):go(screen),delay);
}
function finishJourney(){
  const finish = current === "matched" ? "drop" : trip.walking;
  const summary = {...newTrip(), place:trip.place, service:trip.service, replacement:trip.replacement, finish, vibrate:true};
  for (const button of document.querySelectorAll(".phone button, .demo-events button")) {
    button.disabled = true;
  }
  window.speechSynthesis?.cancel();
  playEarcon([523, 659, 784], [90, 60, 90]);
  setTimeout(() => navigate("done", [], summary, null), 550);
}
function notifyScreen(){document.dispatchEvent(new Event("hanoipath-screen"));}
function setupDriverArrival(onArrival){
  const button=el("simulate-arrival");
  button.hidden=trip.walking!=="pickup" || trip.driverArrived;
  button.onclick=()=>{
    trip.driverArrived=true;
    button.hidden=true;
    remember();
    onArrival();
    showVibration();
    speak("Driver has arrived. "+values.driverAndVehicle());
  };
}
const sharedActions={
  finishJourney,
  restart:()=>navigate("search",[],newTrip(),null),
  report:()=>go("report"),
  returnToWalk:returnToGuidance
};
document.addEventListener("click",event=>{
  const b=event.target.closest("button");
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.go)go(d.go);
  else if(d.boundary)boundary(d.boundary);
  else if(d.walk)beginWalk(d.walk);
  else if(d.say)speak(values[d.say](), true);
  else if(d.action)sharedActions[d.action]();
});
for(const input of document.querySelectorAll("[data-field]")){
  const key=input.dataset.field;
  input.value=trip[key]??"";
  input.addEventListener("input",()=>{trip[key]=input.value;});
}
function navButton(text, action) {
  const button = document.createElement("button");
  button.className = "back";
  button.textContent = text;
  button.onclick = action;
  el("top").append(button);
}
// Calls return through End call or Decline so the meeting outcome is applied.
if (current !== "call" && (trail.length || reviewEdit)) navButton("Back", back);
if (reviewEdit && trail.length) navButton("Cancel edit", () => returnToReview(false));
el("top").insertAdjacentHTML("beforeend", `
  <span class="wordmark" aria-hidden="true">
    <svg viewBox="0 0 36 40" width="31" height="36">
      <path fill="#ffd43b" d="M18 39S2 24 2 17a16 16 0 1 1 32 0c0 7-16 22-16 22"/>
      <path fill="none" stroke="#0b1736" stroke-width="4" stroke-linecap="round" d="M11 23V10m14 13V10M11 19l14-6"/>
    </svg>HanoiPath
  </span>`);
function addScreenPicker(toolbar){
  const labels={
    search:"Search", destination:"Confirm destination",
    transport:"Choose transport", pickup:"Choose pickup", sharing:"Driver note",
    review:"Review ride", pending:"Finding a driver", walking:"Walking directions",
    arrived:"Pickup status", confirm:"Driver check", call:"Pickup call",
    matched:"Ride status",
    done:"Trip complete", report:"Report obstacle"
  };
  const picker=document.createElement("select");
  picker.className="demo-mode__screen";
  picker.setAttribute("aria-label","Jump to demo screen");
  for(const [screen,file] of Object.entries(routes).sort((a,b)=>a[1].localeCompare(b[1]))){
    picker.add(new Option("Screen "+file.split("-")[0]+" · "+labels[screen],screen));
  }
  picker.value=current;
  window.addEventListener("pageshow",()=>{picker.value=current;});
  picker.onchange=()=>{
    const screen=picker.value;
    picker.value=current;
    if(screen===current)return;
    // Keep booking choices, but start the selected demo with its own progress and Back trail.
    const sample=previewTrip(screen);
    if(screen!=="search"){
      sample.place=trip.place || sample.place;
      sample.query=findPlaces(trip.query).length?trip.query:sample.place.name;
      sample.pickup=trip.pickup ?? sample.pickup;
      sample.shared=trip.shared;
      sample.note=trip.note;
      if(trip.service==="Walk" && ["walking","done","report"].includes(screen)){
        sample.service="Walk";
        sample.walking="destination";
      }else if(trip.service && trip.service!=="Walk")sample.service=trip.service;
    }
    navigate(screen,[],sample,null);
  };
  toolbar.append(picker);
}
bindText();
remember();
if (current !== "done") el("title").focus({preventScroll:true});

// The map uses the selected journey's geometry, including off-campus walks.
const campusScreens = ["search", "pickup", "review", "pending", "arrived", "confirm", "call"];
const guidanceScreens = ["walking","report"];
if (campusScreens.includes(current) ||
    (["destination", "transport"].includes(current) && trip.place?.demoWalk) ||
    (guidanceScreens.includes(current) && (campusWalk() || pickupRoute() || cityWalk()))) {
  const mapScript = document.createElement("script");
  mapScript.src = new URL("assets/campus-map.js", rootUrl).href;
  document.head.append(mapScript);
}
