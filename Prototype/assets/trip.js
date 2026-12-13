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
  {name: "D10", address: "Đại học Bách khoa Hà Nội", entrance: "Main entrance", aliases: ["Building D10", "Tòa D10"],
    demoWalk: {
      firstCue: "Demo route: leave D9 and follow the courtyard path for 40 m to the bicycle rack.",
      obstaclePlace: "Bicycle rack on the courtyard path between D9 and D10",
      obstruction: "Parked motorbikes block the path beside the bicycle rack. Stop here.",
      alternative: "From the bicycle rack, turn left onto the pedestrian path around the courtyard. Follow it for 90 m, then turn right at the D10 entrance sign."
    }}
];
const pickups = [
  {name:"Cổng Trần Đại Nghĩa", address:"Trần Đại Nghĩa", metres:220, landmark:"the street side of Cổng Trần Đại Nghĩa", location:[21.0037,105.8473],
    report:"A rider reported parked motorbikes blocking the sidewalk beside the gate sign 10 minutes ago.",
    alternative:"Turn left at the courtyard, pass the security booth, then follow the pedestrian path to the same gate. 320 m from D9."},
  {name:"Cổng Parabol", address:"Giải Phóng", metres:380, landmark:"the street side of Cổng Parabol", location:[21.0046,105.8436]},
  {name:"Cổng A", address:"Đại Cồ Việt", metres:620, landmark:"the street side of Cổng A on Đại Cồ Việt", location:[21.0083,105.8458]},
  {name:"Cổng B", address:"Đại Cồ Việt", metres:710, landmark:"the street side of Cổng B on Đại Cồ Việt", location:[21.0086,105.8478]}
];
function newTrip() {
  return {query:"", place:null, service:"", pickup:null, shared:false,
    note:"", walking:"", detour:false,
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
function beginWalk(purpose){trip.walking=purpose;trip.detour=false;trip.communityWarning=false;go(pickupRoute()?.report ? "blocked" : "walking");}
function vehicleType(){return trip.service==="Motorbike taxi"?"Blue Honda Wave":"White taxi";}
function plateNumber(){return trip.service==="Motorbike taxi"?"29-B1 123.45":"30A 245 18";}
function vehicleDetails(){return vehicleType()+" · plate "+plateNumber();}
function meetingSpotText(){return trip.meetingSpot || ("Street side of "+pickup().name);}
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
  cue:()=>trip.detour?values.alternativeCue():campusWalk()?.firstCue || (trip.walking==="entrance" && trip.place?.entranceCue) || "Turn at the next corner toward "+walkTarget()+".",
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
  el("status").textContent="";
  requestAnimationFrame(()=>{el("status").textContent=message;});
  if(window.hanoiGestures?.enabled){window.hanoiGestures.announce(message);return;}
  if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang="en";speechSynthesis.speak(u);}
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
  report:()=>{trip.reportReturn=current;trip.reportPlace=current==="blocked" && campusWalk()?campusWalk().obstaclePlace:walkTarget();trip.barrier="Parked motorbikes";trip.counts=false;go("reportBlind");},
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
