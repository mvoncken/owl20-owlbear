import OBR from "@owlbear-rodeo/sdk";
import he from 'he';
import { broadcastHP, checkBrokenSettings } from "./owl20-extras";
import DOMPurify from 'dompurify';
import { themeManager } from "./theme";
import { collapseBrRuns } from "./statblock";
import { isGmOnly, stripHiddenNames } from "./whisper";
import "./style.css";

console.log("owl20-owlbear:version:", __VERSION__)

// Rolling log in localStorage: one key per roll, MAX_HISTORY slots reused
// round-robin, plus a counter with the total number of rolls written.
const MAX_HISTORY = 100;
const historyPrefix = () => `owl20.history.${OBR.room.id}`;
const counterKey = () => `${historyPrefix()}.count`;
const slotKey = (n) => `${historyPrefix()}.${n % MAX_HISTORY}`;

const loadHistory = () => {
  const count = parseInt(localStorage.getItem(counterKey())) || 0;
  const rolls = [];
  for (let n = Math.max(0, count - MAX_HISTORY); n < count; n++) {
    try {
      const roll = JSON.parse(localStorage.getItem(slotKey(n)));
      if (roll) rolls.push(roll);
    } catch (e) {
      console.warn("owl20-owlbear: skipping broken history entry", n, e);
    }
  }
  return rolls;
}

const saveToHistory = (roll) => {
  // only keep what renderRoll needs, the full request can be large.
  const entry = JSON.stringify({
    whisper: roll.whisper,
    character: roll.character,
    playerName: roll.playerName,
    playerColor: roll.playerColor,
    charUrl: roll.charUrl,
    html: roll.html,
  });
  const count = parseInt(localStorage.getItem(counterKey())) || 0;
  try {
    localStorage.setItem(slotKey(count), entry);
    localStorage.setItem(counterKey(), count + 1);
  } catch (e) {
    console.warn("owl20-owlbear: could not save roll to history", e);
  }
}

let prevChar = "prev"
const renderRoll = async (roll, persist = true) =>{
    // roll.whisper is a Beyond20 mode, not a flag: see whisper.js
    const gmOnly = isGmOnly(roll.whisper);
    if (gmOnly) {
      const playerName = await OBR.player.getName();
      const role = await OBR.player.getRole();
      // show if DM or same player, otherwise return
      if (role !== "GM" && roll.playerName !== playerName) {
        return;
      }  
    }

    let html = '';
    const char = `${roll.whisper}${roll.character}-${roll.playerName}`;
    // characters have a url, monsters have an avatar, have not seen any other rolls.
    const charUrl = roll.charUrl || roll.request?.character?.url || roll.request?.character?.avatar;
    // isFirst: only show the character/player header if it changes.
    const isFirst = (char !== prevChar);   
    if (isFirst) {
      const name = `${gmOnly ? 'ⓦ ' : ''}${he.encode(roll.character)}`;
      // no url for hidden-name rolls (stripped in broadcastRoll), so no link
      const title = charUrl ? `<a href="${he.encode(charUrl)}" target="_blank" rel="noopener noreferrer">${name}</a>` : name;
      html = `<h3 class="player"><span title="${he.encode(roll.playerName)}" class=playerBubble style="background-color:${roll.playerColor}"></span>${title}</h3>`
    }
    html += roll.html;
    const element = document.querySelector("#rolls-list");
    const node = document.createElement("div");
    node.className = isFirst ? "player-first" : "player-more"
    node.innerHTML = DOMPurify.sanitize(html, {ADD_ATTR: ["target"]});
    element.appendChild(node); 
    window.scrollTo(0, document.body.scrollHeight);
    prevChar = char;
    if (persist) saveToHistory({...roll, charUrl});
}

const broadcastRoll = async (roll) => {
    // "Hide monster and attack name": the roll is public, but roll.request still
    // holds the real names, so drop it before it reaches the players.
    roll = stripHiddenNames(roll);
    // debug: in the popover console, copy(owl20LastRawHtml) gives a fragment for statblock.js
    window.owl20LastRawHtml = roll.html;
    roll.html = collapseBrRuns(roll.html);
    // load sound every time because I want to play 3 at a time if someone 3-clicked.
    const sound = new Audio('dice-89594.mp3');
    sound.load();
    sound.play();      
    roll.playerColor = await OBR.player.getColor();
    roll.playerName = await OBR.player.getName();

    console.log("broadcastRoll", roll)
    if (typeof roll.character  !== 'string') {
      // Is sometimes an empty object instead of null:
      // https://discord.com/channels/@me/1383472368621719654/1445786752819265737
      // fallback tot title, fallback to '*'
      roll.character = roll.playerName;
    }
    OBR.broadcast.sendMessage("owl20.roll", roll, {destination:"ALL"});
    OBR.broadcast.sendMessage("com.friendlymimic.mimic-chat/html", {
      origin: "com.friendlymimic.owl20",
      title: roll.character,
      gmOnly: isGmOnly(roll.whisper),
      html: roll.html,
    }, {destination:"ALL"});
}


OBR.onReady(async () => {
  console.log("owl20-owlbear: OBR Ready")
  const history = loadHistory();
  for (const roll of history) {
    await renderRoll(roll, false);
  }
  if (history.length) {
    // after reload: move the connection info panel below the restored history
    document.querySelector("#rolls-list").appendChild(document.querySelector("#owl20-info"));
    window.scrollTo(0, document.body.scrollHeight);
    // the panel separates old and new rolls, so repeat the character header on the next roll
    prevChar = "prev";
  }
  OBR.broadcast.onMessage("owl20.roll", (event) => {
      renderRoll(event.data); 
  })
  themeManager()

})


const handleLoaded = (settings) => {
  document.querySelector("#loaded").style.display = "block";
  document.querySelector("#not-loaded").style.display = "none";
  handleSettings(settings);
}

const handleSettings = (settings) => {
  console.log("owl20-owlbear: Beyond20 settings updated", settings);
  const el = document.querySelector("#broken-settings");
  const warnings = checkBrokenSettings(settings);
  el.innerHTML = warnings.map(({message}) => `<li>${DOMPurify.sanitize(message)}</li>`).join('');
}

// Listen to owl20-chrome-plugin events
addEventListener("message", (event) => { 
  switch(event.data.type) {
    case 'Beyond20_Roll':
      broadcastRoll(event.data.data);
      break;
    case 'Beyond20_UpdateHP':
      broadcastHP(event.data.data);
      break;    
    case 'Beyond20_Loaded':
      handleLoaded(event.data.data)
      break;    
    case 'Beyond20_NewSettings':
      handleSettings(event.data.data)
      break;
    case 'Beyond20_UpdateHP':
      broadcastHP(event.data.data);
      break;      
    default:
      //Ignore unknown messages silently
  }
})

// Experimental: direct beyonds20 listener without owl20-chrome-plugin inbetween
// This requires that my patches to beyond20 are accepted, and that is not easy.
function addBeyond20EventListener(name, callback) {
    const event = ["Beyond20_" + name, (evt) => {
        const detail = evt.detail || [];
        callback(...detail)
    }, false];
    document.addEventListener(...event);
    return event;
}

addBeyond20EventListener("RenderedRoll", (request) => {
      broadcastRoll(request);
})
// debug
window.OBR = OBR
