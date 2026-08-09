import { mkdir, readFile, writeFile } from "node:fs/promises";

const csvPath = new URL("../data/sample-cards.csv", import.meta.url);
const visualsDir = new URL("../assets/card-visuals/", import.meta.url);

const angelEn = {
  "大天使亞列爾": "Archangel Ariel",
  "大天使亞茲拉爾": "Archangel Azrael",
  "大天使夏彌爾": "Archangel Chamuel",
  "大天使加百列": "Archangel Gabriel",
  "大天使漢尼爾": "Archangel Haniel",
  "大天使耶利米爾": "Archangel Jeremiel",
  "大天使約菲爾": "Archangel Jophiel",
  "大天使麥可": "Archangel Michael",
  "大天使麥達昶": "Archangel Metatron",
  "大天使拉貴爾": "Archangel Raguel",
  "大天使拉斐爾": "Archangel Raphael",
  "大天使拉結爾": "Archangel Raziel",
  "大天使聖德芬": "Archangel Sandalphon",
  "大天使薩基爾": "Archangel Zadkiel",
  "大天使烏列爾": "Archangel Uriel"
};

const categoryEn = {
  "愛": "Love",
  "使命": "Purpose",
  "行動": "Action",
  "直覺": "Intuition",
  "保護": "Protection",
  "健康": "Health",
  "創作": "Creativity",
  "能量": "Energy",
  "療癒": "Healing",
  "豐盛": "Abundance",
  "關係": "Relationships"
};

const en = {
  "all-is-well": ["All Is Well", "Things are unfolding in a higher order", "reassurance, trust, transformation", "The changes before you are guiding you toward a more complete arrangement.", "Even if the situation still feels unresolved, inner and outer signs are quietly rearranging. This card asks you to steady your heart first, then let understanding catch up with the event.", "Do not rush to a conclusion today. Write down three small signs that something has already improved.", "I trust that life supports me in gentle and clear ways."],
  "angel-therapy": ["Angel Therapy", "Hand your worries over to light", "healing, release, support", "You do not have to carry every pressure alone.", "Tension in the body and worry in the mind are signals asking for care. When you are willing to ask for help, healing can begin from an easier place.", "Close your eyes, take three deep breaths, and imagine handing one heavy concern to trustworthy support.", "I allow myself to be healed and supported."],
  "beloved-one": ["Beloved One", "Love is close to your heart", "love, partner, relationship", "A loving connection is asking for more tenderness and honesty.", "This card may point to romance, family, friendship, or the part of you that longs to be loved well. Let love become a practice instead of only a wish.", "Send one sincere message, apology, or blessing without trying to control the reply.", "I am worthy of steady, honest, and nourishing love."],
  "breathe": ["Breathe", "Return to your body before moving on", "breath, relaxation, grounding", "Your next answer becomes clearer when your body feels safe.", "If the mind is crowded, the breath is a doorway back to presence. This card invites you to slow down enough to hear the quieter truth underneath the noise.", "Pause for one minute and breathe out longer than you breathe in.", "My breath brings me back to clarity and peace."],
  "brilliant-idea": ["Brilliant Idea!", "Your inspiration is ready for action", "inspiration, creativity, insight", "The idea you received is not random; it is pointing to a next step.", "Inspiration may arrive before the full plan is visible. Protect the spark, write it down, and test it with one concrete movement rather than waiting for certainty.", "Capture the idea and list one small experiment you can complete today.", "I honor my insight and give it a grounded beginning."],
  "career-transition": ["Career Transition", "Your work is moving toward your purpose", "career, transition, purpose", "A professional change is helping your path become more aligned.", "This card does not always mean leaving immediately. It may mean redefining your role, learning a skill, or letting your work express more of who you are.", "Name one career direction that feels more alive, then take one practical step toward it.", "My work can evolve with my truth and purpose."],
  "chakra-clearing": ["Chakra Clearing", "Let stagnant energy move", "chakras, clearing, energy", "Your energy field is asking for cleansing and balance.", "Old emotions, stress, and repeated thoughts can gather in the body. This card invites gentle clearing so your vitality and intuition can flow again.", "Drink water, stretch, and imagine light moving through your body from crown to feet.", "I release stagnant energy and welcome clear flow."],
  "clairaudience": ["Clairaudience", "Listen for guidance beneath the noise", "listening, sound, messages", "Important guidance may arrive through words, music, or repeated phrases.", "Your listening is becoming more sensitive. Pay attention to what you hear more than once, especially when a phrase brings peace or recognition.", "Notice one repeated word, song, or sentence today and write down what it awakens.", "I listen with calm trust and receive helpful messages."],
  "claircognizance": ["Claircognizance", "You know more than you can explain", "knowing, insight, judgment", "A quiet inner knowing is worth respecting.", "This card appears when the mind wants proof but the deeper self already recognizes the truth. Do not confuse stillness with uncertainty.", "Write down what you already know, then separate facts from fear.", "I trust the wise knowing that rises within me."],
  "clairsentience": ["Clairsentience", "Your body is part of your guidance", "feeling, empathy, body", "Your feelings are giving you useful information.", "Sensitivity can feel inconvenient, but it often notices what logic has not yet named. Treat your body as a compass, not as an obstacle.", "Before deciding, ask your body where it tightens and where it softens.", "My feelings are meaningful, and I can listen with discernment."],
  "clairvoyance": ["Clairvoyance", "Images and symbols are speaking", "vision, symbols, imagination", "Your inner sight is offering clues.", "Dreams, images, colors, and sudden visual impressions may carry guidance. Stay curious without forcing a literal answer too soon.", "Sketch or describe one image that keeps returning to you.", "I welcome clear inner vision and gentle interpretation."],
  "clear-your-space": ["Clear Your Space", "Make room for fresh energy", "declutter, cleanse, space", "Your environment is ready to support a new rhythm.", "Objects hold memory and attention. Clearing space is not only cleaning; it is choosing what kind of energy you want to live and create within.", "Clear one small surface or corner and notice how your body responds.", "I make space for clarity, beauty, and renewal."],
  "comfort": ["Comfort", "You are held through grief and change", "comfort, grief, companionship", "Support is near, even when the heart feels tender.", "Loss, endings, or emotional fatigue need compassion rather than pressure. This card brings a reminder that you are not abandoned in the passage.", "Let yourself receive comfort from one person, ritual, or quiet moment today.", "I am gently held while my heart heals."],
  "compassion": ["Compassion", "See yourself and others with softer eyes", "compassion, forgiveness, kindness", "A gentler view will open a better path.", "Compassion does not excuse harm or erase boundaries. It helps you stop feeding the story with judgment so wisdom can enter.", "Offer one kind sentence to yourself before responding to someone else.", "I choose compassion with clear and loving boundaries."],
  "counselor": ["Counselor", "Your listening can become medicine", "support, listening, guidance", "Your ability to understand others is meaningful.", "You may be called to support someone, or to receive support yourself. Healing conversations work best when listening and boundaries are both present.", "Have one honest conversation where you listen without rushing to fix.", "My presence can be steady, kind, and wise."],
  "courage": ["Courage", "Move with a brave heart", "courage, strength, action", "You have more strength than the current fear suggests.", "Courage is not the absence of fear; it is the willingness to act while staying connected to your values. This card asks for one brave, grounded step.", "Choose the smallest action that would make you proud of yourself today.", "I act with courage, clarity, and heart."],
  "creative-writing": ["Creative Writing", "Let your inner voice take form", "writing, expression, creation", "Your words are asking to become visible.", "Writing can reveal what thought alone keeps tangled. Whether private or shared, expression will help your insight become clearer and more alive.", "Write freely for ten minutes without editing yourself.", "My voice deserves space, form, and expression."],
  "crystal-clear-intentions": ["Crystal-Clear Intentions", "Name what you truly choose", "clarity, intention, focus", "Clear intention gives your energy a direction.", "When your desire is vague, your actions scatter. This card invites precision: what do you want, why does it matter, and what are you willing to do?", "Write one intention in a sentence simple enough to remember.", "My intention is clear, grounded, and aligned."],
  "divine-order": ["Divine Order", "Trust the deeper arrangement", "order, timing, justice", "There is a larger pattern working through the situation.", "Not every delay is denial. Some pieces are still finding their rightful place. Stay honest, patient, and attentive to the next practical step.", "Look for the part of the situation that is already becoming more balanced.", "I trust divine order while taking wise action."],
  "gentleness": ["Gentleness", "Softness will work better than force", "gentleness, rest, patience", "Your system needs a kinder pace.", "Pushing harder may not create better results now. Gentleness helps you preserve energy, hear guidance, and remain available to what is actually needed.", "Choose one task to approach more slowly and kindly.", "I can be gentle and still be powerful."],
  "gifts-from-god": ["Gifts from God", "Receive support without shrinking", "blessing, receiving, support", "A blessing is trying to reach you.", "Receiving can feel vulnerable when you are used to managing everything alone. This card reminds you that support may arrive through people, timing, ideas, or unexpected openings.", "Say yes to one appropriate offer of help or kindness.", "I receive blessings with gratitude and trust."],
  "healthy-lifestyle": ["Healthy Lifestyle", "Care for the body that carries your light", "health, rhythm, body", "Small daily care will restore your strength.", "Your body is not separate from your spiritual path. Food, rest, movement, and rhythm all affect how clearly you can feel and choose.", "Make one simple health-supporting choice today.", "I care for my body with respect and consistency."],
  "hello-from-heaven": ["Hello from Heaven", "Love continues beyond distance", "message, remembrance, comfort", "A loving presence is closer than it appears.", "This card may bring comfort around someone you miss or a bond that has changed form. Let the message be simple: love is not erased by distance.", "Notice a sign, memory, or moment of warmth and receive it without overanalyzing.", "Love remains present, guiding, and kind."],
  "indigo-and-crystal-children": ["Indigo and Crystal Children", "Honor sensitive and visionary souls", "children, sensitivity, future", "Tender, intuitive energy needs protection and respect.", "This card can point to children, younger people, or your own sensitive inner child. Their clarity may be strong even when their nervous system needs gentleness.", "Create one calmer condition for a sensitive person, including yourself.", "I honor sensitive wisdom with patience and care."],
  "leadership": ["Leadership", "Stand where your values can be seen", "leadership, responsibility, example", "You are being invited to lead by example.", "Leadership here is not control; it is the courage to embody clarity, responsibility, and service. Your steadiness can help others find theirs.", "Take responsibility for one decision you have been avoiding.", "I lead with integrity, steadiness, and care."],
  "life-review": ["Life Review", "Look back to reclaim wisdom", "reflection, review, learning", "Your past contains guidance for the next chapter.", "Reviewing your life is not about blame. It is a way to gather lessons, notice patterns, and honor how far you have come.", "Write three lessons from a past season that can support you now.", "I gather wisdom from my path and move forward lighter."],
  "moon-cycles": ["Moon Cycles", "Move with natural rhythm", "moon, rhythm, cycles", "Your energy has seasons, and each one has value.", "Not every phase is meant for outward action. Some moments are for release, renewal, waiting, or planting. Respecting cycles will help you act with better timing.", "Notice the current moon phase or your inner season, then plan accordingly.", "I trust natural cycles and move with wise timing."],
  "nurture": ["Nurture", "Care is part of the path", "nurture, care, tenderness", "Something in your life needs patient tending.", "Growth becomes sustainable when it is nourished. This card asks you to care for your body, relationships, ideas, or inner child with real consistency.", "Give one living thing, project, or part of yourself focused care today.", "I nurture what matters with steady love."],
  "outdoors": ["Outdoors", "Let nature reset your spirit", "nature, grounding, renewal", "Fresh air will help you remember your natural pace.", "Nature does not rush to prove itself. Spending time outside can soften mental pressure and reconnect you with a wider rhythm.", "Step outside, look at the sky, and breathe without checking your phone.", "I belong to the living world and receive its renewal."],
  "overcoming-difficulties": ["Overcoming Difficulties", "You are rising above the challenge", "challenge, resilience, breakthrough", "A difficult cycle is beginning to lift.", "You may still feel the weight of what happened, but the path is opening. Let each small sign of progress count.", "Name one difficulty you have already survived, and one support you can use now.", "I rise with resilience and welcome a clearer path."],
  "passion": ["Passion", "Let your aliveness guide you", "passion, desire, vitality", "Your enthusiasm is pointing toward something important.", "Passion is not only excitement; it is life force. This card asks you to notice what wakes you up and make room for more of it.", "Do one thing today that makes your energy feel more alive.", "My passion is sacred information, and I follow it wisely."],
  "patience": ["Patience", "Let growth have its own timing", "patience, pregnancy, waiting", "Your desire is growing; give it time to mature.", "Not every delay is failure. Some things need rooting, accumulation, and protection before they can bloom. Patience helps you see beauty in the process.", "Take one caring but non-forcing action for what is still developing.", "I trust the timing of growth and honor each step."],
  "peace": ["Peace", "Return to the root of love", "peace, love, calm", "True peace begins when you remember love is still present.", "The surface may be noisy, but you can choose to see a deeper truth. When fear stops driving the response, a softer and more effective solution can appear.", "Before responding, pause and ask: what choice brings me closer to love?", "I choose peace, and I choose love."],
  "prioritize": ["Prioritize", "Give your energy to what matters most", "priority, order, focus", "Your energy needs a clearer place to land.", "Busy does not always mean effective. This card asks you to identify the core task, relationship, or mission and let the rest become secondary.", "List the three most important things today and begin with the first.", "I focus on what matters most and act with clarity."],
  "prosperity": ["Prosperity", "Allow resources to flow toward you", "abundance, opportunity, receiving", "Open your arms to the support life is sending.", "You are entering a period where resources can move again. Prosperity may arrive as money, ideas, collaboration, time, kindness, or clear direction.", "Take one practical step forward and make one clear request.", "I allow the right support to flow toward me."],
  "relationship-harmony": ["Relationship Harmony", "Return to fairness and respect", "relationship, harmony, repair", "Tension in a relationship is seeking a more balanced expression.", "Harmony is not the same as silencing the truth. It is letting truth be heard with respect so connection can move again.", "Choose one relationship and clarify what you truly want to repair.", "I create harmonious connection through fairness and respect."],
  "remember-who-you-are": ["Remember Who You Are", "Do not shrink your light", "strength, identity, confidence", "You are larger than the fear or doubt in front of you.", "This card returns you to your essence. Your experience, values, and gifts have a place. Do not forget your strength to make others comfortable.", "Write three abilities you have already proven and act from them today.", "I remember my power and use it in bright ways."],
  "sensitivity": ["Sensitivity", "Your sensitivity is a gift", "sensitivity, boundaries, intuition", "Your ability to feel is asking to be protected and trusted.", "Sensitivity is not a burden; it is refined navigation. When a person, place, or choice makes you contract, listen before dismissing it.", "Create a quiet window today and let your intuition speak without interruption.", "My sensitivity is precious, and my boundaries are clear."],
  "spiritual-understanding": ["Spiritual Understanding", "Deeper understanding is opening", "spirituality, learning, insight", "You are beginning to understand the larger lesson behind events.", "Some experiences are not only surface problems; they reveal beliefs, patterns, and soul growth. Stay open as the answer unfolds in layers.", "Read or listen to something that expands your view, then note one sentence that moves you.", "I open to wisdom from a higher perspective."],
  "spread-your-wings": ["Spread Your Wings!", "You are ready to fly", "freedom, adventure, expansion", "Do not wait for every condition to be perfect before you begin.", "Your ability is already strong enough to support the next chapter. This card invites you beyond familiar limits so life can answer your courage.", "Take one expanding action, such as applying, inviting, enrolling, or sharing.", "I spread my wings and enter a wider sky."],
  "take-back-your-power": ["Take Back Your Power!", "You can choose again", "power, boundaries, agency", "Take your choice back from fear.", "You may have given too much authority to other opinions, old stories, or outside pressure. This card reminds you that your role and action can be redefined.", "Name one place where you are reclaiming responsibility today.", "I take back my power and use it wisely."],
  "teaching-and-learning": ["Teaching and Learning", "Wisdom grows as it is shared", "learning, teaching, wisdom", "You are both student and teacher.", "When you share what you learn, your understanding deepens. When you teach, you also discover what still wants to grow within you.", "Share one recent insight in a simple way with someone who may need it.", "I am open to learning and generous in sharing wisdom."],
  "victory": ["Victory!", "Your effort is bearing fruit", "victory, completion, recognition", "Your persistence is creating visible results.", "This card does not ask you to stop working; it asks you to acknowledge progress. Celebration stabilizes energy and gives you strength for the next step.", "Celebrate one completed or emerging result today.", "I honor my effort and welcome victory."],
  "you-are-safe": ["You Are Safe", "Protection is around you", "safety, protection, trust", "You are protected, and you can release excessive vigilance.", "Fear may keep rehearsing worst-case outcomes. This card reminds you that clear boundaries and inner trust can exist together.", "Imagine steady light surrounding you, then make one practical arrangement that helps you feel safer.", "I am safe, and I have the strength to protect my path."],
  "you-know-what-to-do": ["You Know What to Do", "Inner wisdom has already answered", "wisdom, decision, action", "You already know the next step; now trust it and move.", "If you keep seeking more confirmation, you may be avoiding the responsibility of the answer. Return to the quietest inner voice.", "Take one small action today that you already know is right.", "I trust my wisdom and take clear action now."]
};

const visualPalettes = [
  ["#e9f7f8", "#f8ead1", "#59654b", "#d9bd62"],
  ["#edf0ff", "#fbf1dc", "#4f5f77", "#caa85d"],
  ["#ecf6ea", "#fff2df", "#56684f", "#d8a766"],
  ["#f2eefb", "#fff5de", "#62577b", "#d2b65e"],
  ["#e8f5ff", "#f9eadf", "#4f6875", "#d0a35d"],
  ["#f6efe7", "#e7f2ee", "#755c45", "#c9b05f"]
];

function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;
  const text = String(csvText || "").replace(/^\uFEFF/, "");

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (insideQuotes && next === '"') {
        value += '"';
        index += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
      continue;
    }

    if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
      continue;
    }

    value += char;
  }

  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);

  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1).map((cells) => Object.fromEntries(headers.map((header, index) => [header, (cells[index] || "").trim()])));
}

function toCsv(rows, headers) {
  return [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => quoteCsv(row[header] || "")).join(","))
  ].join("\n") + "\n";
}

function quoteCsv(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return '"' + text.replaceAll('"', '""') + '"';
  return text;
}

function escapeXml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function wrapTitle(title) {
  const words = title.split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > 17 && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function createVisual(card, index) {
  const [sky, glow, ink, gold] = visualPalettes[index % visualPalettes.length];
  const titleLines = wrapTitle(en[card.id][0]);
  const subtitle = en[card.id][1];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1040" viewBox="0 0 720 1040" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(en[card.id][0])}</title>
  <desc id="desc">${escapeXml(subtitle)}</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${sky}"/>
      <stop offset=".62" stop-color="#f8faf4"/>
      <stop offset="1" stop-color="${glow}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="35%" r="48%">
      <stop offset="0" stop-color="#fff8d8" stop-opacity=".95"/>
      <stop offset=".45" stop-color="#fff8d8" stop-opacity=".34"/>
      <stop offset="1" stop-color="#fff8d8" stop-opacity="0"/>
    </radialGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#3f352a" flood-opacity=".16"/>
    </filter>
  </defs>
  <rect width="720" height="1040" rx="44" fill="#2f3641"/>
  <rect x="38" y="38" width="644" height="964" rx="34" fill="url(#bg)"/>
  <rect x="72" y="72" width="576" height="896" rx="28" fill="none" stroke="#a99c80" stroke-width="7"/>
  <circle cx="360" cy="272" r="245" fill="url(#halo)"/>
  <path d="M360 425 C322 326 244 261 122 246 C211 186 310 209 360 310 C410 209 509 186 598 246 C476 261 398 326 360 425Z" fill="#ccecf1" opacity=".62"/>
  <path d="M360 310 L360 616" stroke="#9cd5df" stroke-width="17" stroke-linecap="round" opacity=".65"/>
  <circle cx="360" cy="294" r="46" fill="${gold}" opacity=".95"/>
  <circle cx="360" cy="294" r="27" fill="#fff7d9"/>
  <g filter="url(#softShadow)">
    <rect x="112" y="634" width="496" height="${titleLines.length === 1 ? 124 : 164}" rx="54" fill="#fffaf0" opacity=".92" stroke="#d6c4a9" stroke-width="3"/>
    ${titleLines.map((line, lineIndex) => `<text x="360" y="${titleLines.length === 1 ? 708 : 692 + lineIndex * 44}" text-anchor="middle" font-family="Georgia, serif" font-size="36" font-weight="700" fill="${ink}">${escapeXml(line)}</text>`).join("\n    ")}
  </g>
  <text x="360" y="862" text-anchor="middle" font-family="Georgia, serif" font-size="23" font-weight="700" fill="${ink}" opacity=".82">${escapeXml(en[card.id][2].split(",")[0].trim().toUpperCase())}</text>
  <text x="360" y="904" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="${ink}" opacity=".72">${escapeXml(angelEn[card.angel] || card.angel)}</text>
</svg>
`;
}

await mkdir(visualsDir, { recursive: true });
const rows = parseCsv(await readFile(csvPath, "utf8"));
const headers = [
  "id", "name", "name_en", "angel", "angel_en", "subtitle", "subtitle_en",
  "keywords", "keywords_en", "category", "category_en", "message", "message_en",
  "detail", "detail_en", "guidance", "guidance_en", "affirmation", "affirmation_en",
  "image", "hero_image", "sort_order", "is_active"
];

const enriched = rows.map((row, index) => {
  const text = en[row.id];
  if (!text) throw new Error(`Missing English text for ${row.id}`);
  const heroImage = `assets/card-visuals/${row.id}.svg`;
  return {
    ...row,
    name_en: text[0],
    angel_en: angelEn[row.angel] || row.angel,
    subtitle_en: text[1],
    keywords_en: text[2],
    category_en: categoryEn[row.category] || row.category,
    message_en: text[3],
    detail_en: text[4],
    guidance_en: text[5],
    affirmation_en: text[6],
    hero_image: heroImage
  };
});

await Promise.all(enriched.map((row, index) => {
  return writeFile(new URL(`${row.id}.svg`, visualsDir), createVisual(row, index));
}));

await writeFile(csvPath, toCsv(enriched, headers));
