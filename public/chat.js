// Support chat DEMO: scripted answers.
// Every bot answer lives in FLOWS below so wording can be reviewed and edited in one place.
// Service details are sample content (based on Extern's published services) and are not verified.
// This is a demonstration, not a live service.

const ph = (label) => `<span class="placeholder">${label}</span>`;
const call = (name, number, note = "") =>
  `<a class="contact" href="tel:${number.replace(/[^\d+]/g, "")}">📞 ${name}: ${number}${note ? `<br><small>${note}</small>` : ""}</a>`;

const C = {
  emergency: call("Emergency services", "999", "Police, ambulance, fire (112 also works)"),
  samaritans: call("Samaritans", "116 123", "Free, 24/7, UK and Ireland"),
  lifeline: call("Lifeline (Northern Ireland)", "0808 808 8000", "Free crisis support, 24/7"),
  nihe: call("Housing Executive homeless line", "03448 920 900", "Northern Ireland, including out of hours"),
  housingRights: call("Housing Rights (NI)", "028 9024 5640", "Free advice on eviction, rent and tenancy"),
  drhe: call("Homeless Freephone (Dublin)", "1800 707 707", "Emergency accommodation in Dublin"),
  threshold: call("Threshold (ROI)", "1800 454 454", "Advice for renters at risk of losing their home"),
  hseDrugs: call("HSE Drugs & Alcohol Helpline (ROI)", "1800 459 459"),
  hst: call("Extern Homeless Support Team", "028 9033 0433", 'Belfast, North Down &amp; Ards, Mid-Ulster, Enniskillen · <span class="nolink">hst@extern.org</span>'),
  externOutreach: `<span class="contact">🤝 Extern outreach team: ${ph("phone number + hours")}</span>`,
  externHead: call("Extern main office (NI)", "028 9084 0555", "Mon to Fri, 9am to 5pm"),
  externAddiction: `<span class="contact">🤝 Extern drug &amp; alcohol service: ${ph("referral number / drop-in times")}</span>`,
};

const MENU = [
  { label: "I need somewhere to sleep tonight", to: "tonight" },
  { label: "I might lose my home", to: "atRisk" },
  { label: "Help with drugs or alcohol", to: "substance" },
  { label: "I'm worried about someone else", to: "someoneElse" },
  { label: "I'm not safe right now", to: "crisis", urgent: true },
];
const BACK = { label: "Back to the start", to: "menu" };
const HUMAN = { label: "Talk to a real person", to: "human" };

const FLOWS = {
  welcome: {
    say: [
      "Hi, I'm a demo support assistant 👋",
      "⚠️ This is a demonstration only, not a real service, and nothing here is advice. If you're in danger, call 999.",
      "In this demo I can show how a chatbot might help someone find somewhere to stay, get support with drugs or alcohol, or find someone to talk to. You don't need to give your name.\n\nWhat's going on for you today?",
    ],
    options: MENU,
  },
  menu: { say: ["What can I help with?"], options: MENU },

  // ---------- Homelessness ----------
  tonight: {
    say: ["Thanks for reaching out. Let's get you somewhere safe tonight.", "First, are you safe right now?"],
    options: [
      { label: "Yes, I'm safe for now", to: "tonightWhere" },
      { label: "No, I'm not safe", to: "crisis", urgent: true },
    ],
  },
  tonightWhere: {
    say: ["Which area are you in? This helps me give you the right number."],
    options: [
      { label: "Belfast", to: "tonightNI" },
      { label: "Elsewhere in Northern Ireland", to: "tonightNI" },
      { label: "Dublin", to: "tonightDublin" },
      { label: "Elsewhere in Ireland", to: "tonightROI" },
    ],
  },
  tonightNI: {
    say: [
      `The Housing Executive has a legal duty to help if you're homeless tonight. Call them and say "I have nowhere to sleep tonight".${C.nihe}`,
      `Extern's Homeless Support Team can then help with housing applications, benefits and support, at their King Street advice centre in Belfast or wherever you're staying:${C.hst}`,
      "Is there anything else you need right now?",
    ],
    options: [
      { label: "Where can I get food?", to: "food" },
      { label: "Somewhere to shower or charge my phone", to: "dayCentre" },
      { label: "What happens when I call?", to: "whatHappens" },
      HUMAN, BACK,
    ],
  },
  tonightDublin: {
    say: [
      `In Dublin, call the Homeless Freephone to be placed in emergency accommodation tonight.${C.drhe}`,
      `Or contact the outreach team:${C.externOutreach}`,
    ],
    options: [{ label: "Where can I get food?", to: "food" }, HUMAN, BACK],
  },
  tonightROI: {
    say: [
      `Outside Dublin, contact the homeless section of your local county council. Out of hours, the Gardaí can connect you to emergency accommodation.\n\n${ph("Details to add: council numbers per county")}`,
      `You can also contact the outreach team:${C.externOutreach}`,
    ],
    options: [HUMAN, BACK],
  },
  whatHappens: {
    say: [
      "When you call, they'll ask a few questions, like your name, date of birth, where you stayed last night and if you have any health needs.\n\nYou don't need ID to ask for help tonight. If you have a dog or a partner, tell them, as some places can take you together.",
    ],
    options: [{ label: "Where can I get food?", to: "food" }, HUMAN, BACK],
  },
  food: {
    say: [`Here are places serving free food near you:\n\n${ph("Details to add: soup runs, food banks and meal times by area")}`, "Food banks usually need a referral, which a support worker can give you."],
    options: [{ label: "Somewhere to shower or charge my phone", to: "dayCentre" }, HUMAN, BACK],
  },
  dayCentre: {
    say: [`Day centres offer showers, laundry, phone charging, hot drinks and someone to talk to:\n\n${ph("Details to add: day centre names, addresses and hours")}`],
    options: [{ label: "Where can I get food?", to: "food" }, HUMAN, BACK],
  },
  gp: {
    say: [
      "Yes. You can register with a GP even if you have no fixed address or ID. You can use a day centre or hostel address, or just say you're homeless.",
      `Some areas also have specialist health teams for people who are homeless:\n\n${ph("Details to add: local homeless health services")}`,
    ],
    options: [HUMAN, BACK],
  },
  atRisk: {
    say: ["I'm sorry you're dealing with this. The earlier you get help, the more options there are.", "What's happening?"],
    options: [
      { label: "I've got an eviction notice", to: "eviction" },
      { label: "I'm behind on rent", to: "eviction" },
      { label: "I have to leave where I'm staying", to: "leaving" },
      { label: "Leaving prison, hospital or care soon", to: "leaving" },
    ],
  },
  eviction: {
    say: [
      "Don't ignore letters or leave the property until you've had advice. In most cases a landlord has to follow a legal process, and you may have more time than you think.",
      `Get free, independent advice:${C.housingRights}${C.threshold}`,
      `Extern's Homeless Support Team can help with appeals, talking to your landlord, benefits and keeping your tenancy:${C.hst}`,
    ],
    options: [HUMAN, BACK],
  },
  leaving: {
    say: [
      "Contact the Housing Executive (NI) or your council (ROI) as soon as possible, ideally before you have to leave. Ask for a homelessness assessment.",
      `${C.nihe}`,
      `If you're leaving prison, hospital or care, ask your key worker to make a referral before your release date.${C.hst}`,
    ],
    options: [HUMAN, BACK],
  },

  // ---------- Substance use ----------
  substance: {
    say: [
      "Thanks for telling me. There's no judgement here, and you don't have to want to stop to get support.",
      "What would help most right now?",
    ],
    options: [
      { label: "I want to cut down or stop", to: "stop" },
      { label: "Ways to use more safely", to: "harmReduction" },
      { label: "Someone might be overdosing", to: "overdose", urgent: true },
      { label: "I just want to talk to someone", to: "human" },
    ],
  },
  stop: {
    say: [
      "That's a big step, and it's worth being proud of.",
      "⚠️ If you drink heavily every day, or use benzos, please don't stop suddenly on your own. Withdrawal can be dangerous. A doctor or a drug and alcohol service can help you do it safely.",
      `Ways to get started:${C.externAddiction}${C.hseDrugs}\n\nYour GP can also refer you, and you don't need to be registered at an address to see one.`,
    ],
    options: [
      { label: "What happens at the first appointment?", to: "firstAppt" },
      { label: "Support for alcohol", to: "alcohol" },
      HUMAN, BACK,
    ],
  },
  firstAppt: {
    say: [
      "A worker will have a chat with you about what you use, how it's affecting you and what you want to change. You decide the goals.\n\nIt's confidential, and you won't be reported to the police for telling them about drug use.",
    ],
    options: [HUMAN, BACK],
  },
  alcohol: {
    say: [`For alcohol support:\n\n${ph("Details to add: alcohol service and local AA meetings")}`, C.externAddiction],
    options: [HUMAN, BACK],
  },
  harmReduction: {
    say: [
      "Some ways to stay safer:\n\n• Never use alone, or tell someone where you are\n• Start low and go slow, especially with a new batch\n• Don't mix drugs, or drugs and alcohol\n• Use clean equipment every time\n• Carry naloxone if you use opioids",
      `Get free naloxone and clean equipment:\n\n${ph("Details to add: needle exchange / naloxone locations")}`,
    ],
    options: [
      { label: "What is naloxone?", to: "naloxone" },
      { label: "What to do in an overdose", to: "overdose", urgent: true },
      BACK,
    ],
  },
  naloxone: {
    say: [
      "Naloxone is a medicine that can reverse an opioid overdose (heroin, methadone, some painkillers) for long enough to get help.\n\nIt's free, it's safe to give even if you're not sure it's an opioid overdose, and a drug and alcohol service can show you how to use it in about 10 minutes.",
    ],
    options: [{ label: "Where can I get it?", to: "harmReduction" }, BACK],
  },
  overdose: {
    alert: true,
    say: [
      `If someone is unresponsive, not breathing properly, or has blue lips:\n\n1. Call 999 now${C.emergency}\n2. Give naloxone if you have it\n3. Put them in the recovery position\n4. Stay with them until help arrives`,
      "You won't get in trouble for calling for help. Paramedics are there to save a life.",
    ],
    options: [{ label: "They're OK now, what next?", to: "afterOverdose" }, BACK],
  },
  afterOverdose: {
    say: ["Naloxone can wear off before the drugs do, so they still need to be checked by a paramedic or hospital.", `Afterwards, a drug and alcohol service can talk to you both:${C.externAddiction}`],
    options: [HUMAN, BACK],
  },

  // ---------- Someone else ----------
  someoneElse: {
    say: ["It's good of you to look out for them. Who are you worried about?"],
    options: [
      { label: "Someone sleeping rough", to: "roughSleeper" },
      { label: "A family member's drinking or drug use", to: "family" },
    ],
  },
  roughSleeper: {
    say: [
      "If they're in danger or seem very unwell, call 999.",
      `Otherwise, let an outreach team know where and when you saw them, plus a description. They'll go and offer support.${C.externOutreach}${C.nihe}`,
    ],
    options: [BACK],
  },
  family: {
    say: [
      "Supporting someone you love can be exhausting, and your wellbeing matters too.",
      `Extern offers support for families, even if your loved one isn't ready for help:\n\n${ph("Details to add: family support service")}${C.hseDrugs}`,
    ],
    options: [HUMAN, BACK],
  },

  // ---------- Crisis & human hand-off ----------
  crisis: {
    alert: true,
    say: [
      `I'm really glad you reached out. If you're in immediate danger, please call 999 now.${C.emergency}`,
      `If you're having thoughts of ending your life, or just can't cope, you can talk to someone right now, any time:${C.samaritans}${C.lifeline}`,
      "I'm still here if you want to keep chatting.",
    ],
    options: [
      { label: "I need somewhere safe to stay", to: "tonightWhere" },
      { label: "Help with drugs or alcohol", to: "substance" },
      BACK,
    ],
  },
  human: {
    say: [
      `You can speak to a support worker:${C.hst}${C.externHead}\n\n${ph("Live chat / WhatsApp hours")}\n\nOutside these hours:${C.samaritans}`,
      `In the full version, this button could pass the chat to a staff member on live chat, with the person's permission.`,
    ],
    options: [BACK],
  },
  fallback: {
    say: ["Sorry, I'm still learning and didn't quite get that. Could you pick one of these, or try other words?"],
    options: MENU,
  },
};

// Keyword routing for free text. Safety rules are checked first, always.
const RULES = [
  { to: "crisis", words: ["suicid", "kill myself", "end it", "end my life", "want to die", "self harm", "self-harm", "don't want to be here", "dont want to be here", "hurt myself", "not safe", "being attacked", "abuse"] },
  { to: "overdose", words: ["overdos", "od'd", "not breathing", "isn't breathing", "stopped breathing", "unconscious", "won't wake", "wont wake", "blue lips"] },
  { to: "firstAppt", words: ["police", "reported", "confidential", "first appointment"] },
  { to: "whatHappens", words: ["id", "dog", "pet", "what happens when i call", "housing executive"] },
  { to: "gp", words: ["doctor", "gp", "nurse", "medical"] },
  { to: "naloxone", words: ["naloxone", "narcan"] },
  { to: "harmReduction", words: ["needle", "safer", "safely", "clean works", "harm reduction"] },
  { to: "leaving", words: ["leaving prison", "released", "kicked out", "thrown out", "thrown me out", "prison", "leaving care", "hospital discharge"] },
  { to: "family", words: ["my son", "my daughter", "my partner", "my husband", "my wife", "my mum", "my dad", "my brother", "my sister", "family"] },
  { to: "roughSleeper", words: ["sleeping rough near", "someone sleeping", "saw someone", "rough sleeper"] },
  { to: "stop", words: ["stop drinking", "stop using", "quit", "cut down", "detox", "rehab", "methadone programme", "get clean", "get sober"] },
  { to: "alcohol", words: ["alcohol", "drink", "drinking", "drunk"] },
  { to: "substance", words: ["drug", "heroin", "coke", "cocaine", "crack", "spice", "benzo", "tablets", "using", "addict", "methadone", "weed", "cannabis"] },
  { to: "eviction", words: ["evict", "notice to quit", "landlord", "rent", "arrears"] },
  { to: "food", words: ["food", "hungry", "eat", "meal", "soup"] },
  { to: "dayCentre", words: ["shower", "wash", "laundry", "clothes", "charge my phone", "day centre"] },
  { to: "tonightWhere", words: ["tonight", "sleep", "bed", "hostel", "shelter", "homeless", "nowhere", "street", "rough"] },
  { to: "human", words: ["person", "human", "worker", "talk to someone", "speak to someone"] },
  { to: "menu", words: ["hi", "hello", "hey", "help", "menu", "start"] },
];

function route(text) {
  const t = ` ${text.toLowerCase()} `;
  for (const r of RULES) {
    if (r.words.some((w) => {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${esc}${w.length <= 4 ? "\\b" : ""}`).test(t);
    })) return r.to;
  }
  return "fallback";
}

// ---------- UI ----------
const $msgs = document.getElementById("messages");
const $form = document.getElementById("composer");
const $input = document.getElementById("input");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Only one reply plays at a time. Safety actions (Help now, urgent buttons, crisis words) always
// interrupt whatever is playing or loading, so a slow AI answer can never block emergency help.
let busy = false;
let runId = 0;
let aiAbort = null;
function startRun() {
  runId++;
  if (aiAbort) { aiAbort.abort(); aiAbort = null; }
  $msgs.querySelectorAll(".typing").forEach((t) => t.remove());
  busy = true;
  return runId;
}
function endRun(id) { if (id === runId) busy = false; }

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function scroll() { $msgs.scrollTop = $msgs.scrollHeight; }
function clearChips() { $msgs.querySelectorAll(".chips").forEach((c) => c.remove()); }
function plainText(html) { const d = document.createElement("div"); d.innerHTML = html; return d.textContent.trim(); }

function addUser(text) {
  const el = document.createElement("div");
  el.className = "msg user";
  el.innerHTML = escapeHtml(text);
  $msgs.appendChild(el); scroll();
}

function isSafety(option) { return option.urgent || SAFETY_ROUTES.has(option.to); }

function addChips(options) {
  const wrap = document.createElement("div");
  wrap.className = "chips";
  options.forEach((o) => {
    const b = document.createElement("button");
    b.className = "chip" + (o.urgent ? " urgent" : "");
    b.textContent = o.label;
    b.onclick = () => {
      if (busy && !isSafety(o)) return;
      addUser(o.label);
      remember("user", o.label);
      play(o.to);
    };
    wrap.appendChild(b);
  });
  $msgs.appendChild(wrap); scroll();
}

async function play(key) {
  const id = startRun();
  const node = FLOWS[key] || FLOWS.fallback;
  clearChips();
  // The AI sees what the scripts said, so typing after using the buttons keeps the context.
  remember("assistant", node.say.map(plainText).join("\n"));
  for (const line of node.say) {
    const typing = document.createElement("div");
    typing.className = "typing"; typing.textContent = "Assistant is typing…";
    $msgs.appendChild(typing); scroll();
    await sleep(Math.min(1100, 350 + line.length * 4));
    typing.remove();
    if (id !== runId) return; // interrupted by a safety action
    const el = document.createElement("div");
    el.className = "msg bot" + (node.alert ? " alert" : "");
    el.innerHTML = line;
    $msgs.appendChild(el); scroll();
  }
  if (node.options) addChips(node.options);
  endRun(id);
}

// ---------- AI answers (Netlify function) ----------
// Buttons and crisis keywords always use the fixed scripts above.
// Other typed questions go to /api/chat, which answers from the knowledge files.
// If the function isn't set up (no API key, or opened as a local file) the scripts answer instead.
const SAFETY_ROUTES = new Set(["crisis", "overdose"]);
const AI = { available: location.protocol.startsWith("http") ? null : false, history: [] };

function formatAI(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(\+?\d[\d ]{5,}\d)/g, (n) => `<a href="tel:${n.replace(/[^\d+]/g, "")}">${n}</a>`)
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
}

// Conversation so far, sent with each AI question. Consecutive turns from the same side are merged.
function remember(role, content) {
  if (!content) return;
  const last = AI.history[AI.history.length - 1];
  if (last && last.role === role) last.content = `${last.content}\n${content}`.slice(-1500);
  else AI.history.push({ role, content: content.slice(-1500) });
  AI.history = AI.history.slice(-20);
}

// Returns "answered", "failed" (show the scripted answer instead) or "interrupted" (a safety action took over).
async function askAI(text) {
  const id = startRun();
  clearChips();
  const controller = new AbortController();
  aiAbort = controller;
  const typing = document.createElement("div");
  typing.className = "typing"; typing.textContent = "Assistant is typing…";
  $msgs.appendChild(typing); scroll();

  const el = document.createElement("div");
  el.className = "msg bot ai";
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [...AI.history, { role: "user", content: text }] }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) {
      if (res.status === 503 || res.status === 404) AI.available = false;
      if (res.status === 429) {
        const info = await res.json().catch(() => ({}));
        if (id !== runId) return "interrupted";
        if (info.error === "daily_limit") AI.available = false; // use the scripts for the rest of this visit
        const note = document.createElement("div");
        note.className = "msg bot";
        note.textContent = info.error === "daily_limit"
          ? "I can't answer typed questions right now, but the options below still work, and you can always call one of the numbers I give."
          : "You're sending messages quite quickly. Please wait a minute before typing again. In the meantime, these options still work:";
        $msgs.appendChild(note); scroll();
      }
      return "failed";
    }
    AI.available = true;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let answer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      answer += decoder.decode(value, { stream: true });
      const problem = answer.includes("\u0000");
      if (problem) answer = answer.split("\u0000")[0];
      if (answer.trim()) {
        if (!el.isConnected) { typing.remove(); $msgs.appendChild(el); }
        el.innerHTML = formatAI(answer);
        scroll();
      }
      if (problem) { reader.cancel().catch(() => {}); throw new Error("answer_problem"); }
    }
    if (!answer.trim()) return "failed";

    el.insertAdjacentHTML("beforeend", '<span class="ai-note">⚠️ Demo AI answer: not advice and may be wrong. In an emergency call 999.</span>');
    remember("user", text);
    remember("assistant", answer.trim());
    addChips([HUMAN, BACK]);
    return "answered";
  } catch {
    // Network drop, stream error, a problem marker from the server, or a safety interruption.
    if (id !== runId) return "interrupted";
    if (el.isConnected) el.remove();
    return "failed";
  } finally {
    typing.remove();
    if (aiAbort === controller) aiAbort = null;
    endRun(id);
  }
}

// Returns false if the message wasn't accepted (so the text stays in the box).
function sendText(text) {
  text = text.trim();
  if (!text) return false;
  const r = route(text);
  const safety = SAFETY_ROUTES.has(r);
  if (busy && !safety) return false;
  addUser(text);
  if (safety || AI.available === false) {
    remember("user", text);
    play(r);
    return true;
  }
  askAI(text).then((outcome) => {
    if (outcome !== "failed") return;
    remember("user", text);
    play(r);
  });
  return true;
}

$form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (sendText($input.value)) $input.value = "";
});
document.getElementById("helpNow").onclick = () => {
  addUser("I need help now");
  remember("user", "I need help now");
  play("crisis");
};

// Quick exit: button or pressing Esc twice. Replaces history entry so Back doesn't return here.
function quickExit() { window.location.replace("https://www.google.com/search?q=weather"); }
document.getElementById("quickExit").onclick = quickExit;
let lastEsc = 0;
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const now = Date.now();
  if (now - lastEsc < 600) quickExit();
  lastEsc = now;
});

// "Try saying" examples on the side panel
const TRY = ["I've got nowhere to sleep tonight", "I want to stop drinking", "my mate isn't breathing", "my landlord is kicking me out", "where can I get a shower", "I'm worried about my son's drug use"];
const $try = document.getElementById("trySay");
if ($try) TRY.forEach((t) => {
  const b = document.createElement("button");
  b.className = "chip"; b.textContent = `"${t}"`;
  b.onclick = () => sendText(t);
  $try.appendChild(b);
});

// Start: ?q=... (from the Example questions page) asks that question straight away.
(async () => {
  const q = new URLSearchParams(location.search).get("q");
  await play("welcome");
  if (q) sendText(q);
})();
