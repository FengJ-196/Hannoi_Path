(() => {
  const shell = document.querySelector(".shell");
  const panel = document.createElement("div");
  panel.className = "campus-panel";
  panel.innerHTML = `
    <figure class="campus-map">
      <figcaption><strong>HUST campus</strong><span></span></figcaption>
      <canvas width="1280" height="1024" aria-hidden="true"></canvas>
      <footer>
        <span>Illustrative routes · North up</span>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>
      </footer>
    </figure>`;
  const controls = shell.querySelector(".demo-events");
  if (controls) panel.append(controls);
  shell.append(panel);

  const caption = panel.querySelector("figcaption span");
  const canvas = panel.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const base = new Image();
  const blue = "#174dcc", green = "#11634b", ink = "#182d32", red = "#ae331e";
  // Base pixels in a 640 × 512 view. Origin 21.008 N, 105.841 E.
  // x = east degrees × 100000, y = south degrees × 107100.
  const start = [311, 417];
  const lakeCorner = [270, 416];
  const blockage = [242, 458];
  const d8 = [169, 414];
  const direct = [start, lakeCorner, [267, 452], [262, 458], blockage, [207, 455], [202, 415], d8];
  const detour = [blockage, [262, 458], [267, 452], [271, 381], [218, 374], [203, 383], [202, 415], d8];
  const mapPoint = ([lat, lon]) => [(lon - 105.841) * 100000, (21.008 - lat) * 107100];
  const library = mapPoint([21.0044854, 105.8440882]); // OSM building 158465680
  const eastGate = "Cổng Trần Đại Nghĩa";
  const insideGate = mapPoint(pickups.find(p => p.name.startsWith(eastGate)).location);
  const parabol = mapPoint(pickups.find(p => p.name === "Cổng Parabol").location);
  const east = [start, [346, 422], [358, 422], [359, 317], [373, 322]];
  const west = [start, lakeCorner, [272, 316]];
  const courtyard = [205, 316], gateBlockage = [167, 316];
  const north = [...west, [255, 316], [246, 299], [212, 244], [180, 244], [180, 132], [154, 132], [154, 86]];
  const gates = {
    "Cổng A": [...north, [165, 83], [165, 61]],
    "Cổng B": [...north, [165, 83], [256, 82], [257, 57]],
    "Cổng Parabol": [...west, courtyard, gateBlockage, [144, 316], parabol],
    [eastGate]: [...east, insideGate]
  };
  const gateDetour = [...west, courtyard, [205, 275], [143, 275], [143, 308], [89, 308], [77, 311], parabol];
  const lakeWalk = Boolean(campusWalk() || (["destination", "transport"].includes(current) && trip.place?.demoWalk));
  const zoom = lakeWalk ? 2.5 : 1;
  const project = ([x, y]) => lakeWalk ? [(x - 110) * zoom, (y - 306) * zoom] : [x, y];

  function routeAhead(path, vertex, next) {
    if (trip.blockageReached && isPathBlocked()) return path.slice(next);
    if (!trip.approaching) return path.slice(vertex);
    return approachSegment(path, vertex, next);
  }

  // Walk backwards along the bends from the next turn to stop about 10 m short.
  // One base-map unit is approximately one metre on this campus.
  function approachSegment(path, vertex, next) {
    let remaining = 10;
    for (let i = next; i > vertex; i--) {
      const [x, y] = path[i];
      const dx = path[i - 1][0] - x;
      const dy = path[i - 1][1] - y;
      const length = Math.hypot(dx, dy);
      if (length > remaining) {
        const ratio = remaining / length;
        return [[x + ratio * dx, y + ratio * dy], ...path.slice(i)];
      }
      remaining -= length;
    }
    return path.slice(vertex);
  }

  if (cityWalk()) {
    const route = cityWalk();
    const full = route.flatMap(step => step[3].slice(0,-1));
    panel.querySelector("figcaption strong").textContent = "Hà Nội · Walking route";
    panel.querySelector("footer span").innerHTML = '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · OSRM';
    const streets = document.createElement("script");
    streets.src = new URL("assets/hanoi-streets.js", rootUrl).href;
    streets.onload = () => {
      const layers = window.hanoiStreets;
      const paths = {};
      for (const key of ["park","water","street","road"]) {
        const shape = paths[key] = new Path2D();
        for (const points of layers[key]) {
          shape.moveTo(points[0],points[1]);
          for(let i=2;i<points.length;i+=2)shape.lineTo(points[i],points[i+1]);
        }
      }
      function paint(target, bounds, ahead, small) {
        const g=target.getContext("2d"), w=target.width/2, h=target.height/2;
        const xs=bounds.map(p=>p[0]), ys=bounds.map(p=>p[1]);
        const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
        const scale=Math.min(small?2.2:0.6,(w-92)/(x1-x0||1),(h-84)/(y1-y0||1));
        const ox=w/2-(x0+x1)*scale/2, oy=h/2-(y0+y1)*scale/2;
        const project=([x,y])=>[ox+x*scale,oy+y*scale];
        g.setTransform(2,0,0,2,0,0);
        g.fillStyle="#ebeae3"; g.fillRect(0,0,w,h);
        g.save();
        g.translate(ox,oy); g.scale(scale,scale);
        g.fillStyle="#cce1bc"; g.fill(paths.park);
        g.fillStyle="#a3d7e8"; g.fill(paths.water);
        g.lineCap=g.lineJoin="round";
        for(const [key,color,size] of [["street","white",4],["road","#d5c9a5",10],["road","#fff4c6",8]]){
          g.lineWidth=Math.max(size,1.6/scale);
          g.strokeStyle=color; g.stroke(paths[key]);
        }
        g.restore();
        g.font="600 14px Arial"; g.textAlign="center";
        g.lineWidth=4; g.strokeStyle="white"; g.fillStyle="#48564d";
        for(const [x,y,name] of layers.labels){
          const [u,v]=project([x,y]);
          if(u>62 && u<w-62 && v>24 && v<h-25){
            g.strokeText(name,u,v); g.fillText(name,u,v);
          }
        }
        line(ahead,isPathBlocked()?red:blue,g,project);
        function marker(point,color,radius){
          g.beginPath();g.arc(...project(point),radius,0,Math.PI*2);
          g.strokeStyle="white";g.lineWidth=5;g.stroke();g.fillStyle=color;g.fill();
        }
        marker(full.at(-1),green,10);
        marker(ahead[0],blue,small?9:11);
        if(small){
          g.textAlign="left";g.font="11px Arial";
          g.fillStyle="white";g.fillRect(0,h-18,195,18);
          g.fillStyle=ink;g.fillText("© OpenStreetMap · OpenFreeMap",5,h-5);
          target.hidden=false;
        }else{
          g.font="bold 16px Arial";
          const [sx,sy]=project(full[0]);
          g.fillStyle=ink;g.fillRect(sx-18,sy+15,36,22);
          g.fillStyle="white";g.fillText("D9",sx,sy+31);
          const [x,y]=project(full.at(-1));
          const text=displayName(), width=g.measureText(text).width+20;
          const left=Math.max(6,Math.min(w-width-6,x-width/2));
          g.fillStyle=green;g.fillRect(left,y-39,width,24);
          g.fillStyle="white";g.fillText(text,left+width/2,y-21);
        }
      }
      function drawCity(){
        const index=Math.min(trip.walkStep||0,route.length-1);
        const segment=route[index][3];
        const remaining=route.slice(index).flatMap(step=>step[3].slice(0,-1));
        const ahead=routeAhead(remaining,0,segment.length-1);
        caption.textContent="D9 → "+displayName()+" · "+(trip.place.walkMetres/1000).toFixed(1)+" km · Blue dot = demo position";
        paint(canvas,full,ahead,false);
        const preview=el("route-preview");
        if(preview)paint(preview,trip.approaching?[ahead[0],segment.at(-1)]:segment,ahead,true);
      }
      document.addEventListener("walk-step-changed",drawCity);
      drawCity();
    };
    document.head.append(streets);
    return;
  }

  function drawSegment(path, end) {
    const preview = el("route-preview");
    if (!preview) return;
    const track = preview.getContext("2d");
    const [x, y] = path[0];
    const dx = end[0] - x, dy = end[1] - y;
    const scale = Math.min(2.7, 250 / Math.abs(dx), 100 / Math.abs(dy));
    const left = Math.max(0, Math.min(640 * scale - 340, (x + dx / 2) * scale - 170));
    const top = Math.max(0, Math.min(512 * scale - 155, (y + dy / 2) * scale - 78));
    track.setTransform(2, 0, 0, 2, 0, 0);
    track.drawImage(base, -left, -top, 640 * scale, 512 * scale);
    const local = ([px, py]) => [px * scale - left, py * scale - top];
    if (isPathBlocked()) {
      line(path.slice(0, 2), red, track, local);
    } else {
      line(path, blue, track, local);
    }
    // North is up on the map. Only the maneuver banner gives heading-relative directions.
    track.beginPath();
    track.arc(x * scale - left, y * scale - top, 10, 0, Math.PI * 2);
    track.strokeStyle = "white";
    track.lineWidth = 4;
    track.stroke();
    track.fillStyle = blue;
    track.fill();
    track.fillStyle = "white";
    track.fillRect(0, 137, 144, 18);
    track.fillStyle = ink;
    track.font = "11px Arial";
    track.fillText("© OpenStreetMap · Demo", 4, 150);
    preview.hidden = false;
  }

  function line(points, color, context = ctx, transform = project) {
    if (points.length < 2) return;
    context.beginPath();
    for (const point of points) context.lineTo(...transform(point));
    context.lineJoin = context.lineCap = "round";
    context.strokeStyle = "white";
    context.lineWidth = 11;
    context.stroke();
    context.strokeStyle = color;
    context.lineWidth = 7;
    if (color === red) context.setLineDash([10, 10]);
    context.stroke();
    context.setLineDash([]);
  }

  function dot(point, color, radius = 8) {
    ctx.beginPath();
    ctx.arc(...project(point), radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function label(point, text, color, dx = 0, dy = -32) {
    const [x, y] = project(point);
    ctx.font = "bold 18px Arial";
    const width = ctx.measureText(text).width + 24;
    const left = Math.max(8, Math.min(632 - width, x + dx - width / 2));
    ctx.beginPath();
    ctx.roundRect(left, y + dy - 17, width, 34, 9);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "white";
    ctx.fillText(text, left + width / 2, y + dy);
  }

  function place(x, y, text, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = "bold 16px Arial";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffffffdd";
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = "#4a5b58";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawLake() {
    const blocked = isPathBlocked();
    const bypass = trip.detour;
    caption.textContent = "D9 → D8 · " + (blocked ? "Path blocked" : bypass ? "Lakeside detour" : "Hồ Tiền walk");
    place(...project(library), "Tạ Quang Bửu Library");
    place(125, 193, "D6");
    place(314, 275, "Hồ Tiền");
    const origin = lakeDetourStart();
    let path = direct;
    if (bypass) {
      // Join the northbound shore path from the rider's current turn.
      path = origin === 3 ? detour : [...direct.slice(origin, Math.max(2, origin + 1)), ...detour.slice(3)];
      if (trip.detourApproach) {
        const position = approachSegment(direct, origin - 1, origin === 3 ? direct.indexOf(blockage) : origin)[0];
        path = [position, ...path.slice(origin === 1 ? 0 : 1)];
      }
    }
    const steps = bypass ? [0, path.length - 5, path.length - 3, path.length - 1] : [0, 1, 2, 7];
    const index = trip.walkStep || 0;
    const vertex = steps[index];
    const next = !bypass && index === 2 ? 4 : steps[index + 1] ?? vertex;
    const ahead = routeAhead(trip.followingOriginal ? path.slice(0, path.indexOf(blockage) + 1) : path, vertex, next);
    if (!blocked) line(ahead, blue);
    if (blocked && trip.blockageMessage) {
      line(ahead.slice(0, 2), red);
      label(ahead[0], "Blocked", red, 0, -38);
    } else if (blocked || trip.followingOriginal || (bypass && origin === 3)) {
      line([[216, 455], [257, 458]], red);
      label(blockage, trip.followingOriginal && !blocked ? "Reported" : "Blocked", red, 0, 39);
      dot(blockage, red);
    }
    dot(d8, green);
    label(d8, "D8", green);
    dot(start, ink);
    label(start, "D9", ink, 0, 34);
    if (current === "walking") {
      dot(ahead[0], blue, 12);
      const preview = !bypass && vertex < 4 ? ahead.slice(0, ahead.indexOf(blockage) + 1) : ahead;
      drawSegment(preview, path[next]);
    }
  }

  function drawCampus(pickupIndex) {
    const selected = pickups[pickupIndex];
    const gate = selected?.name.split(" (")[0];
    const bypass = selected?.report && trip.detour;
    let path = bypass ? gateDetour : gates[gate];
    const origin=pickups[trip.walkFromGate];
    const atPickup = ["arrived","call"].includes(current);
    if (bypass && !origin && trip.detourStart) {
      path = gateDetour.slice(gateDetour.indexOf(courtyard));
      if (trip.detourApproach) {
        const route = gates[gate];
        const next = trip.detourStart === 2 ? gateBlockage : courtyard;
        path.unshift(approachSegment(route, 0, route.indexOf(next))[0]);
      } else if (trip.detourStart === 2) path.unshift(gateBlockage);
    }
    if(origin && path){
      const old=origin.report?gateDetour:gates[origin.name.split(" (")[0]];
      // Join the two campus paths at their last shared waypoint.
      let fork=0;
      while(old[fork+1] && old[fork+1].every((v,i)=>v===path[fork+1]?.[i]))fork++;
      path=old.slice(fork).reverse().concat(path.slice(fork+1));
    }
    caption.textContent = current === "pickup" && !selected
      ? "D9 · Hover over or focus a pickup to preview its route."
      : selected ? "D9 → " + selected.landmark : "Starting point · D9 parking area";
    place(207, 109, "C1");
    place(410, 51, "Đại Cồ Việt");
    place(24, 173, "Giải Phóng", -Math.PI / 2);
    place(465, 205, "Trần Đại Nghĩa", Math.PI / 2);
    place(615, 186, "Tạ Quang Bửu", Math.PI / 2);
    place(library[0], library[1] - 3, "Tạ Quang Bửu");
    place(library[0], library[1] + 15, "Library");
    place(234, 417, "Hồ Tiền");
    place(163, 431, "D8");
    if(atPickup)caption.textContent="Rider at "+selected.landmark;
    else if(origin)caption.textContent=origin.name+" → "+selected.name;
    else if (bypass) caption.textContent += " · Detour";
    const inGuidance = guidanceScreens.includes(current);
    const index = inGuidance ? trip.walkStep || 0 : 0;
    const last = path ? path.length - 1 : 0;
    const originalApproach = selected?.report && !bypass && !origin && inGuidance;
    const steps = originalApproach
      ? [0, path.indexOf(courtyard), path.indexOf(gateBlockage)]
      : selected?.steps && !bypass
      ? [0, 2, 3, last]
      : [0, Math.ceil(last / 2), last];
    const vertex = atPickup ? last : steps[index] ?? 0;
    const next = steps[index + 1] ?? vertex;
    const approach = originalApproach && trip.followingOriginal ? path.slice(0, steps[2] + 1) : path;
    const ahead = path && routeAhead(approach, vertex, next);
    if (!atPickup && ahead && !isPathBlocked()) line(ahead, blue);
    for (const [name, route] of Object.entries(gates)) {
      const end = name === gate ? path.at(-1) : route.at(-1);
      const color = name === gate ? (bypass ? green : blue) : ink;
      dot(end, color);
      if (name === eastGate) label(end, name, color, 77, -29);
      else label(end, name, color);
    }
    if (path && (selected?.report || isPathBlocked())) {
      const obstruction = isPathBlocked() && trip.blockageMessage ? ahead[0] : gateBlockage;
      dot(obstruction, red);
      label(obstruction, "Obstruction", red, 18, 34);
    }
    if(atPickup)dot(path.at(-1),blue,10);
    else if(!origin){
      dot(start, green);
      label(start, "D9 · Start", green, 0, 36);
    }
    if (path && current === "walking") {
      dot(ahead[0], blue, 12);
      drawSegment(ahead, path[next]);
    }
  }

  function draw(index = trip.pickup) {
    if (!base.naturalWidth) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const [x, y] = project([0, 0]);
    ctx.drawImage(base, x, y, 640 * zoom, 512 * zoom);
    if (lakeWalk) drawLake();
    else drawCampus(index);
  }

  if (current === "pickup") {
    const choices = el("choices");
    function preview(event) {
      const button = event.target.closest("[data-pickup-index]");
      if (button) draw(Number(button.dataset.pickupIndex));
    }
    choices.addEventListener("pointerover", preview);
    choices.addEventListener("focusin", preview);
    choices.addEventListener("pointerleave", () => draw());
    new MutationObserver(() => {
      const focused = choices.querySelector(".gesture-focus");
      if (focused) draw(Number(focused.dataset.pickupIndex));
    }).observe(choices, {subtree:true, attributes:true, attributeFilter:["class"]});
  }
  document.addEventListener("walk-step-changed", () => draw());
  base.onload = () => draw();
  base.src = new URL("assets/hust-campus.png", rootUrl).href;
})();
