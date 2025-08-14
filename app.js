// --- Enumerations ---
const RSI = [
  { code: "R1", label: "<30" },
  { code: "R2", label: "30-40" },
  { code: "R3", label: "40-60" },
  { code: "R4", label: "60-70" },
  { code: "R5", label: ">70" },
];
const MACD = [
  { code: "M1", label: "BullCross" },
  { code: "M2", label: "BearCross" },
  { code: "M3", label: "BullCont" },
  { code: "M4", label: "BearCont" },
  { code: "M5", label: "Neutral" },
  { code: "M6", label: "BullWeak" },
  { code: "M7", label: "BearWeak" },
];
const STOCH = [
  { code: "S1", label: "<20_BullCross" },
  { code: "S2", label: "<20_BearCross" },
  { code: "S3", label: "<20_None" },
  { code: "S4", label: "20-80_BullCross" },
  { code: "S5", label: "20-80_BearCross" },
  { code: "S6", label: "20-80_None" },
  { code: "S7", label: ">80_BullCross" },
  { code: "S8", label: ">80_BearCross" },
  { code: "S9", label: ">80_None" },
];
const VWAP = [
  { code: "V1", label: "Above" },
  { code: "V2", label: "Below" },
  { code: "V3", label: "CrossUp" },
  { code: "V4", label: "CrossDown" },
  { code: "V5", label: "FarAbove" },
  { code: "V6", label: "FarBelow" },
];
const CANDLE = [
  { code: "C1", label: "Green" },
  { code: "C2", label: "Red" },
];
const VOLUME = [
  { code: "Vol0", label: "None" },
  { code: "Vol1", label: "Low" },
  { code: "Vol2", label: "Medium" },
  { code: "Vol3", label: "High" },
];
const PRICE = [
  { code: "P1", label: "MinorResistance" },
  { code: "P2", label: "MajorResistance" },
  { code: "P3", label: "MinorSupport" },
  { code: "P4", label: "MajorSupport" },
];

// --- Populate dropdowns ---
function fillSelect(id, arr){
  const el = document.getElementById(id);
  arr.forEach(o => {
    const opt = document.createElement("option");
    opt.value = o.code;
    opt.textContent = `${o.code} — ${o.label}`;
    el.appendChild(opt);
  });
}
fillSelect("rsi", RSI);
fillSelect("macd", MACD);
fillSelect("stoch", STOCH);
fillSelect("vwap", VWAP);
fillSelect("candle", CANDLE);
fillSelect("volume", VOLUME);
fillSelect("price", PRICE);

// --- Scoring helpers (mirrors the PDF/CSV logic) ---
function scoreRSI(code){
  switch(code){
    case "R1": return {bull:0.5, bear:1.0, note:"Deep oversold"};
    case "R2": return {bull:0.5, bear:0.5, note:"Mild oversold"};
    case "R3": return {bull:0.0, bear:0.0, note:"RSI neutral"};
    case "R4": return {bull:0.5, bear:0.0, note:"Mild overbought"};
    case "R5": return {bull:1.0, bear:0.5, note:"Extreme overbought"};
  } return {bull:0, bear:0, note:""};
}
function scoreMACD(code){
  switch(code){
    case "M1": return {bull:3.0, bear:0.0, note:"MACD bull cross"};
    case "M2": return {bull:0.0, bear:3.0, note:"MACD bear cross"};
    case "M3": return {bull:2.0, bear:0.0, note:"MACD bullish continuation"};
    case "M4": return {bull:0.0, bear:2.0, note:"MACD bearish continuation"};
    case "M5": return {bull:0.5, bear:0.5, note:"MACD neutral"};
    case "M6": return {bull:1.0, bear:0.0, note:"MACD bull weakening"};
    case "M7": return {bull:0.0, bear:1.0, note:"MACD bear weakening"};
  } return {bull:0, bear:0, note:""};
}
function parseStoch(code){
  const label = STOCH.find(s=>s.code===code)?.label || "";
  const [region, cross] = label.split("_");
  return {region, cross};
}
function scoreStoch(code){
  const {region, cross} = parseStoch(code);
  let bull=0, bear=0, note=[];
  if(region === "<20"){
    if(cross==="BullCross"){ bull+=1.5; note.push("Stoch<20 bull cross"); }
    else if(cross==="BearCross"){ bear+=0.5; note.push("Stoch<20 bear cross"); }
    else note.push("Stoch<20 neutral");
  } else if(region === "20-80"){
    if(cross==="BullCross"){ bull+=1.0; note.push("Stoch mid bull cross"); }
    else if(cross==="BearCross"){ bear+=1.0; note.push("Stoch mid bear cross"); }
    else note.push("Stoch mid neutral");
  } else if(region === ">80"){
    if(cross==="BearCross"){ bear+=1.5; note.push("Stoch>80 bear cross"); }
    else if(cross==="BullCross"){ bull+=0.5; note.push("Stoch>80 bull cross"); }
    else note.push("Stoch>80 neutral");
  }
  return {bull, bear, note:note.join(", ")};
}
function scoreVWAP(code){
  switch(code){
    case "V1": return {bull:1.0, bear:0.0, note:"Above VWAP"};
    case "V2": return {bull:0.0, bear:1.0, note:"Below VWAP"};
    case "V3": return {bull:2.0, bear:0.0, note:"Crossed up VWAP"};
    case "V4": return {bull:0.0, bear:2.0, note:"Crossed down VWAP"};
    case "V5": return {bull:1.0, bear:0.0, note:"Far above VWAP"};
    case "V6": return {bull:0.0, bear:1.0, note:"Far below VWAP"};
  } return {bull:0, bear:0, note:""};
}
function scoreCandle(code){
  return code==="C1" ? {bull:1.0, bear:0.0, note:"Green candle"} : {bull:0.0, bear:1.0, note:"Red candle"};
}
function scoreVolume(code, candle){
  if(code==="Vol0") return {adj:-0.5, note:"No volume"};
  if(code==="Vol1") return {adj:-0.25, note:"Low volume"};
  if(code==="Vol2") return {adj:0.0, note:"Medium volume"};
  if(code==="Vol3"){
    return {adj:1.0, note:(candle==="C1"?"High volume supports green":"High volume supports red")};
  }
  return {adj:0, note:""};
}
function scorePriceContext(code, candle, volume){
  let bull=0, bear=0, notes=[];
  const highVol = (volume==="Vol3");
  if(code==="P3"){ bull+=1.0; notes.push("Near minor support"); if(candle==="C2" && highVol){ bear+=1.0; notes.push("Break risk red high vol"); } }
  if(code==="P4"){ bull+=2.0; notes.push("Near major support"); if(candle==="C2" && highVol){ bear+=2.0; notes.push("Break risk red high vol"); } }
  if(code==="P1"){ bear+=1.0; notes.push("Near minor resistance"); if(candle==="C1" && highVol){ bull+=1.0; notes.push("Breakout risk green high vol"); } }
  if(code==="P2"){ bear+=2.0; notes.push("Near major resistance"); if(candle==="C1" && highVol){ bull+=2.0; notes.push("Breakout risk green high vol"); } }
  return {bull, bear, note:notes.join(", ")};
}
function classify(bull, bear){
  const diff = bull - bear;
  if(diff >= 2.0) return "Bull";
  if(diff <= -2.0) return "Bear";
  return "Mixed";
}
function confidence(bull, bear, volume){
  const diff = Math.abs(bull - bear);
  const volBoost = {Vol0:-1, Vol1:-0.5, Vol2:0, Vol3:0.5}[volume] || 0;
  const metric = diff + volBoost;
  if(metric >= 4) return "Very High";
  if(metric >= 2.5) return "High";
  if(metric >= 1.5) return "Medium";
  return "Low";
}

// --- Compute from UI ---
function compute(){
  const rsi = document.getElementById("rsi").value;
  const macd = document.getElementById("macd").value;
  const stoch = document.getElementById("stoch").value;
  const vwap = document.getElementById("vwap").value;
  const candle = document.getElementById("candle").value;
  const volume = document.getElementById("volume").value;
  const price = document.getElementById("price").value;

  const s1 = scoreRSI(rsi);
  const s2 = scoreMACD(macd);
  const s3 = scoreStoch(stoch);
  const s4 = scoreVWAP(vwap);
  const s5 = scoreCandle(candle);
  const s6 = scorePriceContext(price, candle, volume);

  const volAdj = scoreVolume(volume, candle);
  const bullAdj = (candle==="C1") ? volAdj.adj : 0;
  const bearAdj = (candle==="C2") ? volAdj.adj : 0;

  const bull = s1.bull + s2.bull + s3.bull + s4.bull + s5.bull + s6.bull + bullAdj;
  const bear = s1.bear + s2.bear + s3.bear + s4.bear + s5.bear + s6.bear + bearAdj;

  const cls = classify(bull, bear);
  const conf = confidence(bull, bear, volume);

  const code = [rsi, macd, stoch, vwap, candle, volume, price].join("-");

  // Notes + upgrade to richer labels
  const notes = [s1.note, s2.note, s3.note, s4.note, s5.note, volAdj.note, s6.note].filter(Boolean);

  // Special callouts
  if(price==="P2" && candle==="C1" && volume==="Vol3") notes.unshift("Breakout imminent (major resistance + green + high vol)");
  if(price==="P4" && candle==="C2" && volume==="Vol3") notes.unshift("Breakdown imminent (major support + red + high vol)");
  if(rsi==="R5" && vwap==="V5") notes.push("Overextended rally risk (RSI>70 & far above VWAP)");
  if(rsi==="R1" && vwap==="V6") notes.push("Oversold exhaustion risk (RSI<30 & far below VWAP)");

  return {code, bull:bull.toFixed(2), bear:bear.toFixed(2), cls, conf, notes};
}

// --- UI wiring ---
document.getElementById("checkBtn").addEventListener("click", () => {
  const out = compute();
  const result = document.getElementById("result");
  result.classList.remove("hidden");
  document.getElementById("bullScore").textContent = out.bull;
  document.getElementById("bearScore").textContent = out.bear;
  document.getElementById("confidence").textContent = out.conf;
  document.getElementById("code").textContent = out.code;

  const badge = document.getElementById("badge");
  badge.textContent = out.cls === "Bull" ? "Bullish" : (out.cls === "Bear" ? "Bearish" : "Indecisive / Mixed");
  badge.className = "badge " + (out.cls === "Bull" ? "bull" : out.cls === "Bear" ? "bear" : "mixed");

  const ul = document.getElementById("notes");
  ul.innerHTML = "";
  out.notes.forEach(n => { const li=document.createElement("li"); li.textContent = n; ul.appendChild(li); });

  // History
  const hist = document.getElementById("history");
  const li = document.createElement("li");
  li.textContent = `${out.code} → ${badge.textContent} (${out.conf})`;
  hist.prepend(li);
  while(hist.children.length > 10) hist.removeChild(hist.lastChild);
});

// --- Build a moving ticker ---
function tickerItems(){
  // Generate a few high-conviction and mixed examples
  const examples = [
    ["R5","M1","S1","V3","C1","Vol3","P4"], // big bull
    ["R1","M2","S8","V4","C2","Vol3","P4"], // big bear, breakdown risk
    ["R5","M1","S4","V3","C1","Vol3","P2"], // bull vs major resistance (breakout risk)
    ["R2","M2","S2","V4","C2","Vol3","P3"], // bear vs minor support (break risk)
    ["R3","M5","S6","V1","C1","Vol1","P1"], // mixed, indecisive
  ];
  return examples.map(arr => {
    const code = arr.join("-");
    const prev = ["rsi","macd","stoch","vwap","candle","volume","price"];
    const out = computeFromCodes(arr[0],arr[1],arr[2],arr[3],arr[4],arr[5],arr[6]);
    const label = `${expand(arr[0])} | ${expand(arr[1])} | ${expand(arr[2])} | ${expand(arr[3])} | ${expand(arr[4])} | ${expand(arr[5])} | ${expand(arr[6])} → ${out.cls} ${out.conf}`;
    const tone = out.cls==="Bull"?"green":out.cls==="Bear"?"red":"yellow";
    return { code, label, tone };
  });
}
function expand(code){
  const map = Object.fromEntries([...RSI, ...MACD, ...STOCH, ...VWAP, ...CANDLE, ...VOLUME, ...PRICE].map(x=>[x.code, x.label]));
  return `${code} ${map[code]||""}`;
}
function computeFromCodes(rsi, macd, stoch, vwap, candle, volume, price){
  // temporarily set selects, compute, then restore (or just call scoring directly)
  const s1 = scoreRSI(rsi);
  const s2 = scoreMACD(macd);
  const s3 = scoreStoch(stoch);
  const s4 = scoreVWAP(vwap);
  const s5 = scoreCandle(candle);
  const s6 = scorePriceContext(price, candle, volume);
  const volAdj = scoreVolume(volume, candle);
  const bullAdj = (candle==="C1") ? volAdj.adj : 0;
  const bearAdj = (candle==="C2") ? volAdj.adj : 0;
  const bull = s1.bull + s2.bull + s3.bull + s4.bull + s5.bull + s6.bull + bullAdj;
  const bear = s1.bear + s2.bear + s3.bear + s4.bear + s5.bear + s6.bear + bearAdj;
  const cls = classify(bull, bear);
  const conf = confidence(bull, bear, volume);
  return {cls, conf};
}
function mountTicker(){
  const container = document.querySelector(".ticker");
  const items = tickerItems();
  const frag = document.createDocumentFragment();
  // Duplicate items so the CSS loop looks continuous
  const dup = items.concat(items);
  dup.forEach(it => {
    const el = document.createElement("div");
    el.className = "ticker-item";
    const tag = document.createElement("span");
    tag.className = "tag " + (it.tone==="green"?"green":it.tone==="red"?"red":"yellow");
    tag.textContent = it.tone==="green"?"BULL":"red"===it.tone?"BEAR":"MIXED";
    el.appendChild(tag);
    const text = document.createElement("span");
    text.textContent = it.label;
    el.appendChild(text);
    frag.appendChild(el);
  });
  container.appendChild(frag);
}
mountTicker();
