// state.js — the room's memory: what you carry, which locks have opened,
// the objective line, and the hint that only speaks once you have stalled.

export const ITEMS = {
  'brass-key':   { name: 'Brass key',   blurb: 'Small, warm, cut for a drawer.' },
  'screwdriver': { name: 'Screwdriver', blurb: 'Flat head, well used.' },
  'note':        { name: 'Torn note',   blurb: 'Click it again to read.' },
  'fuse':        { name: 'Glass fuse',  blurb: 'Rated for one violet lamp.' },
  'crank':       { name: 'Clock crank', blurb: 'Square socket, heavy handle.' },
  'iron-key':    { name: 'Iron key',    blurb: 'Cold. Cut for the front door.' },
};

export const SAFE_CODE = '4729';

export function createState() {
  return {
    screen: 'title',          // title | room | escaped
    overlay: null,            // null | note | keypad | painting
    inventory: [],
    selected: null,
    flags: {
      rugLifted: false, drawerOpen: false, ventOpen: false,
      fuseIn: false, uvOn: false, safeOpen: false,
      clockWound: false, doorOpen: false,
    },
    keypadEntry: '',
    message: 'The workshop door clicked shut behind you. Three locks. One hour of moonlight.',
    objective: 'Search the room. Start with what looks almost tidy.',
    startedAt: 0, elapsed: 0, clicks: 0, hintsUsed: 0,
    lastProgressAt: 0, hover: null, mouse: { x: 0, y: 0 },
    toast: null, shake: 0, doorSwing: 0, drawerSlide: 0, safeSwing: 0,
  };
}

// The chain, in the order the room teaches it. Each stage names the
// objective shown up top and the hint offered after a stall.
export const STAGES = [
  { done: s => s.inventory.includes('brass-key'),
    objective: 'Search the room. Start with what looks almost tidy.',
    hint: 'One corner of the rug does not lie flat. Lift it.' },
  { done: s => s.flags.drawerOpen,
    objective: 'A brass key. Something small and locked wants it.',
    hint: 'Select the brass key, then click the desk drawer.' },
  { done: s => s.flags.ventOpen,
    objective: 'A screwdriver, and a note about the moon. What is screwed shut?',
    hint: 'Select the screwdriver, then click the wall vent.' },
  { done: s => s.flags.fuseIn,
    objective: 'A glass fuse behind the vent. Something electrical is dead.',
    hint: 'Select the fuse, then click the fuse box by the violet lamp.' },
  { done: s => s.flags.uvOn,
    objective: 'The fuse is in. Wake the violet lamp.',
    hint: 'Click the violet lamp on the desk.' },
  { done: s => s.flags.safeOpen,
    objective: 'Violet light shows what daylight hid. Read the painting, then the safe.',
    hint: 'The painting glows 4 · 7 · 2 · 9 under the moons. Key it into the safe.' },
  { done: s => s.flags.clockWound,
    objective: 'A clock crank from the safe. The grandfather clock has stopped at 11:47.',
    hint: 'Select the crank, then click the grandfather clock.' },
  { done: s => s.inventory.includes('iron-key'),
    objective: 'The clock chimed and something clicked inside it. Look again.',
    hint: 'Click the grandfather clock once more — its belly door is open.' },
  { done: s => s.flags.doorOpen,
    objective: 'The iron key. One lock left: the front door.',
    hint: 'Select the iron key, then click the front door.' },
  { done: () => false,
    objective: 'Out. Dawn, rain-washed stone, and the whole street asleep.',
    hint: 'You are already out.' },
];

export function currentStage(state) {
  for (let i = 0; i < STAGES.length; i++) {
    if (!STAGES[i].done(state)) return i;
  }
  return STAGES.length - 1;
}

export function refreshObjective(state, now) {
  state.objective = STAGES[currentStage(state)].objective;
  state.lastProgressAt = now;
}

export function give(state, item, now) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
  state.toast = { text: `Picked up: ${ITEMS[item].name}`, until: now + 2600 };
  refreshObjective(state, now);
}

export function say(state, message) {
  state.message = message;
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function escapeGrade(state) {
  const t = state.elapsed;
  if (t < 240 && state.hintsUsed === 0) return 'Master clockmaker';
  if (t < 420) return 'Journeyman of locks';
  if (t < 720) return 'Apprentice, unhurried';
  return 'Out before breakfast';
}
