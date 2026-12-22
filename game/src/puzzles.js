// puzzles.js — the chain of locks. Every click answers at once:
// a pickup, an unlock, or a reason it will not budge yet.

import { ITEMS, SAFE_CODE, STAGES, currentStage, give, say, refreshObjective } from './state.js';
import { sfx } from './audio.js';

export function useHint(state, now) {
  state.hintsUsed++;
  say(state, `Hint: ${STAGES[currentStage(state)].hint}`);
  state.lastProgressAt = now;
  sfx.click();
}

export function clickInventory(state, item, now) {
  if (item === 'note' && state.selected === 'note') {
    state.overlay = 'note';
    sfx.click();
    return;
  }
  state.selected = state.selected === item ? null : item;
  say(state, `${ITEMS[item].name} — ${ITEMS[item].blurb}`);
  sfx.click();
  void now;
}

function wrongTool(state, spotLabel) {
  const item = ITEMS[state.selected];
  say(state, `The ${item.name.toLowerCase()} does nothing for the ${spotLabel.toLowerCase()}.`);
  sfx.locked();
}

export function clickHotspot(state, spot, now) {
  const f = state.flags;
  const held = state.selected;
  switch (spot.id) {
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true;
        give(state, 'brass-key', now);
        say(state, 'Under the curled rug corner: a small brass key, still warm from the floorboards.');
        sfx.pickup();
      } else say(state, 'Dust, a lost button, and the memory of a key. Nothing else under the rug.');
      break;

    case 'drawer':
      if (f.drawerOpen) { say(state, 'The drawer is empty now. It smells of cedar and machine oil.'); break; }
      if (held === 'brass-key') {
        f.drawerOpen = true;
        state.selected = null;
        give(state, 'screwdriver', now);
        if (!state.inventory.includes('note')) state.inventory.push('note');
        say(state, 'The brass key turns like it was oiled yesterday. Inside: a screwdriver and a torn note. Click the note twice to read it.');
        sfx.unlock();
        setTimeout(() => sfx.drawer(), 160);
        refreshObjective(state, now);
      } else if (held) wrongTool(state, 'drawer lock');
      else {
        say(state, 'Locked. A small brass keyhole — lock number one. The key must be somewhere almost tidy.');
        sfx.locked();
      }
      break;

    case 'vent':
      if (f.ventOpen) { say(state, 'The vent is empty. Warm air, faintly smelling of violet.'); break; }
      if (held === 'screwdriver') {
        f.ventOpen = true;
        state.selected = null;
        give(state, 'fuse', now);
        say(state, 'Four screws, one clatter — and behind the vent, a glass fuse taped to the duct. The wall breathes, indeed.');
        sfx.screw();
        setTimeout(() => sfx.clatter(), 480);
        refreshObjective(state, now);
      } else if (held) wrongTool(state, 'vent screws');
      else {
        say(state, 'A wall vent, screwed shut at four corners. Something glints behind the slats.');
        sfx.click();
      }
      break;

    case 'fusebox':
      if (f.fuseIn) { say(state, 'All three fuses glow. The violet lamp has power again.'); break; }
      if (held === 'fuse') {
        f.fuseIn = true;
        state.selected = null;
        state.inventory = state.inventory.filter(i => i !== 'fuse');
        say(state, 'The glass fuse seats with a soft click. Somewhere, a violet lamp clears its throat.');
        sfx.fuseIn();
        refreshObjective(state, now);
      } else if (held) wrongTool(state, 'fuse box');
      else {
        say(state, 'Two fuses glow; the third socket is dark and labelled, in pencil, “violet”.');
        sfx.click();
      }
      break;

    case 'lamp':
      if (f.uvOn) { say(state, 'The violet lamp hums. The painting across the room is glowing back.'); break; }
      if (!f.fuseIn) {
        say(state, 'A violet lamp, dead as a doornail. Its cable runs to the fuse box — one fuse is missing.');
        sfx.locked();
      } else {
        f.uvOn = true;
        say(state, 'Violet light floods the workshop. On the moon painting, ink that daylight never showed begins to glow.');
        sfx.uvHum();
        refreshObjective(state, now);
      }
      break;

    case 'painting':
      state.overlay = 'painting';
      sfx.click();
      break;

    case 'safe':
      if (f.safeOpen) { say(state, 'The safe stands open and empty. Lock number two, beaten fair and square.'); break; }
      state.overlay = 'keypad';
      state.keypadEntry = '';
      say(state, f.uvOn
        ? 'The keypad wakes. Four digits — the moons already told you.'
        : 'A keypad safe, lock number two. Four digits, and no idea yet. Something in this room must count.');
      sfx.click();
      break;

    case 'clock':
      if (f.clockWound && !state.inventory.includes('iron-key')) {
        give(state, 'iron-key', now);
        say(state, 'Inside the clock’s belly, on a bed of felt: the iron key. Cold, heavy, and cut for the front door.');
        sfx.pickup();
        refreshObjective(state, now);
      } else if (f.clockWound) {
        say(state, 'Tick, tock. The grandfather clock sounds almost smug about it.');
        sfx.click();
      } else if (held === 'crank') {
        f.clockWound = true;
        state.selected = null;
        state.inventory = state.inventory.filter(i => i !== 'crank');
        say(state, 'The crank bites, the weights rise — and the clock chimes four soft notes. Something clicks open in its belly.');
        sfx.crank();
        setTimeout(() => sfx.chime(), 900);
        refreshObjective(state, now);
      } else if (held) wrongTool(state, 'clock');
      else {
        say(state, 'Stopped at 11:47, pendulum barely breathing. A square crank socket waits in its base.');
        sfx.click();
      }
      break;

    case 'door':
      if (f.doorOpen) break;
      if (held === 'iron-key') {
        f.doorOpen = true;
        state.selected = null;
        say(state, 'The iron key turns, the chain sighs to the floor, and dawn comes in like it owns the place.');
        sfx.unlock();
        setTimeout(() => { sfx.door(); sfx.dawn(); }, 250);
        refreshObjective(state, now);
      } else if (held) wrongTool(state, 'iron lock');
      else {
        say(state, 'Chained, padlocked, iron-locked — lock number three. Cold light leaks underneath. You need the iron key.');
        sfx.locked();
        state.shake = 6;
      }
      break;

    case 'window':
      say(state, 'Rain, rooftops, one lit window across the street. The glass is barred with pretty ironwork. Not this way.');
      sfx.click();
      break;

    case 'desk':
      say(state, 'Pocket watches in pieces, a moth in a jar, candlelight. The clockmaker left mid-sentence, as usual.');
      sfx.click();
      break;

    case 'cat':
      say(state, 'Moth opens one amber eye, judges your progress, and goes back to sleep. She knows where everything is.');
      sfx.click();
      break;

    default:
      sfx.click();
  }
}

export function pressKeypad(state, label, now) {
  if (label === 'C') {
    state.keypadEntry = '';
    sfx.beep(0);
    return;
  }
  if (label === '⏎') {
    trySafeCode(state, now);
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += label;
    sfx.beep(Number(label));
    if (state.keypadEntry.length === 4) {
      setTimeout(() => trySafeCode(state, performance.now()), 260);
    }
  }
}

export function trySafeCode(state, now) {
  if (state.flags.safeOpen) return;
  if (state.keypadEntry === SAFE_CODE) {
    state.flags.safeOpen = true;
    state.overlay = null;
    state.keypadEntry = '';
    give(state, 'crank', now);
    say(state, '4 · 7 · 2 · 9. The safe sighs open on a single object: the clock crank, oiled and waiting.');
    sfx.safeOpen();
    refreshObjective(state, now);
  } else if (state.keypadEntry.length > 0) {
    say(state, 'The keypad blinks red. Wrong count. The moons keep the true one — read them left to right.');
    state.keypadEntry = '';
    state.shake = 5;
    sfx.denied();
  }
}
