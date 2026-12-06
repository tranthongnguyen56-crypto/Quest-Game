(() => {
'use strict';

/* =========================================================
   Daily Quest Master — local edition
   Plain browser app. Save data lives in localStorage.
   ========================================================= */

const SAVE_KEY = 'dqm-local-v1';
const API_KEY_KEY = 'dqm-anthropic-key';
const MAP_W = 1332, MAP_H = 700;

/* ---------- realms ----------
   pano: panorama image + x positions (0..1) of each zone along it
   zoom: region of the world map [x, y, w, h] in map pixels (for realms without a panorama)
   spot: label position on the world map, in % */
const REALMS = {
  cathedral: {
    name: "Paladin's Cathedral", cls: 'Paladin', color: '#e8c675', unlock: 1,
    tagline: 'Light, stone and vows kept.',
    crest: 'assets/crest-cathedral.png', pano: 'assets/pano-cathedral.png', ar: 1976 / 442,
    zones: [['Cloister Garden', .158], ['Grand Staircase', .386], ["Paladin's Cathedral Nave", .604], ['Chapter House & Graveyard', .86]],
    spot: [50.8, 67.4], zoom: [560, 290, 260, 200],
    ranks: ['Acolyte', 'Squire of Light', 'Templar', 'High Paladin', 'Saint of the Vale'],
    intro: ['Bells ring over the cloister. Your vows for the day are written; now they must be kept.',
      'Morning light pours through the stained glass. A full day of duty waits between you and vespers.',
      'The abbot hands you a list sealed in gold wax. Every line is a promise.'],
    setups: ['In the {zone}, a duty waits.', 'A pilgrim at the {zone} asks for your help.',
      'The bells of the {zone} toll for this one.', 'Your oath leads you to the {zone}, where a vow must be kept.'],
    beats: ['The light holds. One more vow kept.', 'A quiet hymn rises behind you. Done.', 'The candle burns steady. You move on.', 'The stones remember your work.'],
    boss: ['At the {zone}, the trial of the day rises.', 'The final rite waits in the {zone}.'],
    end: ['Vespers ring out. Every vow is kept and the cathedral glows in the dusk.', 'The last candle is lit. The order sleeps in peace tonight.']
  },
  dojo: {
    name: "Samurai's Dojo", cls: 'Samurai', color: '#e2557a', unlock: 1,
    tagline: 'One cut at a time.',
    crest: 'assets/crest-dojo.png', pano: 'assets/pano-dojo.png', ar: 1976 / 442,
    zones: [['Lower Path & Torii', .155], ['Cherry Blossom Grove', .35], ['Samurai Dojo', .709], ['Meditation Garden', .87]],
    spot: [90.8, 67.4], zoom: [1100, 250, 232, 280],
    ranks: ['Deshi', 'Ronin', 'Bushi', 'Kensei', 'Shogun of the Isle'],
    intro: ['Petals drift across the stone path. The sensei has set your training for the day.',
      'Mist clears from the mountain. Each task is a kata; perform each one with care.',
      'You bow at the torii. The path up the mountain is long, and every step counts.'],
    setups: ['At the {zone}, your next kata.', 'The sensei points toward the {zone}.',
      'Petals fall at the {zone} as you face your next trial.', 'Breathe. The {zone} waits.'],
    beats: ['A clean cut. The petals settle.', 'The sensei nods once. Enough said.', 'Your breath stays even. Next.', 'The bamboo splits cleanly in two.'],
    boss: ['The master waits in the {zone} for your duel.', 'In the {zone}, the hardest kata of the day.'],
    end: ['The sun sets over the meditation garden. Your blade rests, and your mind is still.', 'Training complete. The cherry trees whisper your name.']
  },
  glade: {
    name: "Archer's Glade", cls: 'Ranger', color: '#7cc464', unlock: 1,
    tagline: 'Patience, aim, release.',
    crest: 'assets/crest-glade.png', pano: 'assets/pano-glade.png', ar: 1976 / 442,
    zones: [['Ancient Grove', .16], ['Stream Crossing', .41], ['Glade Village Hub', .60], ['Elven Shrine', .86]],
    spot: [26.9, 86.3], zoom: [150, 400, 400, 230],
    ranks: ['Forager', 'Pathfinder', 'Ranger', 'Warden of the Wood', 'Eagle-Eye'],
    intro: ['Dew on the moss, wind in the canopy. Today’s hunt is mapped out before you.',
      'The glade wakes slowly. Your quiver holds one arrow for every task.',
      'An eagle circles overhead. The forest trails lead through the work of the day.'],
    setups: ['Fresh tracks lead through the {zone}.', 'Nock an arrow at the {zone}.',
      'The villagers of the {zone} need your help.', 'Something waits deep in the {zone}.'],
    beats: ['Thwip. Straight to the mark.', 'The forest exhales. On to the next trail.', 'Clean shot. The eagle cries approval.', 'You retrieve the arrow and move on.'],
    boss: ['Something ancient stirs at the {zone}.', 'The great beast of the {zone} blocks the path.'],
    end: ['Your quiver is empty and every arrow found its mark. The shrine glows softly.', 'The glade falls quiet. The hunt is done.']
  },
  hideout: {
    name: "Rogue's Hideout", cls: 'Rogue', color: '#d0544a', unlock: 1,
    tagline: 'In and out before anyone notices.',
    crest: 'assets/crest-hideout.png', pano: 'assets/pano-hideout.png', ar: 1976 / 442,
    zones: [['Alley Entrance', .097], ['Cavern Slums', .5], ['Underground Docks', .89]],
    spot: [23.3, 55.7], zoom: [100, 200, 380, 220],
    ranks: ['Pickpocket', 'Cutpurse', 'Shadow', 'Guildmaster', 'Prince of Thieves'],
    intro: ['Rain drips into the alley. The Guild has posted today’s jobs, and every one pays.',
      'A note slides under your door: a list of marks, no signature.',
      'Torches gutter in the caverns. Time to work quietly.'],
    setups: ['A job in the {zone}.', 'Word on the street in the {zone}: a job needs handling.',
      'Slip into the {zone} and take care of business.', 'The fence in the {zone} wants this done by nightfall.'],
    beats: ['Clean. No witnesses.', 'You vanish into the shadows, job done.', 'Coin clinks into your pouch.', 'Nobody saw a thing.'],
    boss: ['The big score waits at the {zone}.', 'The Guild’s hardest contract, at the {zone}.'],
    end: ['The last boat slips from the docks. Every job is done and your purse is heavy.', 'The Guild raises a cup in your name tonight.']
  },
  knight: {
    name: "Knight's Bastion", cls: 'Knight', color: '#6f90f0', unlock: 1,
    tagline: 'Hold the wall. Hold the line.',
    crest: 'assets/crest-knight.png', ar: 3.4,
    zones: [['Outer Gate', .14], ['Training Yard', .4], ['Great Hall', .64], ['Throne Room', .87]],
    spot: [61.2, 36], zoom: [600, 40, 380, 260],
    ranks: ['Page', 'Squire', 'Knight', 'Knight-Captain', 'Lord Protector'],
    intro: ['Banners snap on the battlements. The captain has posted the day’s orders.',
      'The drawbridge lowers. Your duties stand between you and the evening feast.'],
    setups: ['Orders from the {zone}.', 'At the {zone}, the captain gives you your orders.',
      'Steel rings in the {zone}. You draw your sword.', 'The {zone} needs a steady hand.'],
    beats: ['The line holds. Well fought.', 'Your shield arm aches, but the task is done.', 'A trumpet sounds from the walls.', 'The captain marks it off the roll.'],
    boss: ['A champion waits in the {zone}.', 'The siege comes to the {zone}.'],
    end: ['The gates close for the night. The bastion stands, and so do you.', 'The feast is laid in the Great Hall. You have earned your seat.']
  },
  mage: {
    name: "Mage's Sanctum", cls: 'Mage', color: '#a274ff', unlock: 1,
    tagline: 'Study, focus, transmute.',
    crest: 'assets/crest-mage.png', ar: 3.4,
    zones: [['Floating Steps', .14], ['Astral Library', .4], ['Observatory', .64], ['Spire Peak', .87]],
    spot: [83.6, 34.9], zoom: [960, 10, 360, 270],
    ranks: ['Apprentice', 'Adept', 'Magus', 'Archmage', 'Astral Sovereign'],
    intro: ['The spire hums with arcane power. Your spellbook lists today’s workings.',
      'Stars wheel above the sanctum. Each task is a spell waiting to be cast.'],
    setups: ['In the {zone}, a spell to cast.', 'A tome in the {zone} falls open to the right page.',
      'The runes of the {zone} begin to glow.', 'Channel your focus at the {zone}.'],
    beats: ['The sigil flares and fades. Spell complete.', 'Arcane dust settles. Done.', 'The stars shift a little in your favour.', 'Another page of the grimoire turns.'],
    boss: ['A rift tears open at the {zone}.', 'The great working of the day, atop the {zone}.'],
    end: ['The spire goes quiet. Every spell is cast and the stars are aligned.', 'You close the grimoire. The sanctum hums contentedly.']
  },
  assassin: {
    name: 'Assassin Peaks', cls: 'Assassin', color: '#9fb4cc', unlock: 3,
    tagline: 'Unseen, unheard, unstoppable.',
    ar: 3.4,
    zones: [['Foothill Camp', .14], ['Shadow Pass', .4], ['Hidden Monastery', .64], ['Frozen Summit', .87]],
    spot: [44.7, 15.7], zoom: [440, 20, 330, 210],
    ranks: ['Initiate', 'Blade', 'Phantom', 'Grandmaster', 'The Unseen'],
    intro: ['Snow falls on the peaks. Your targets for the day are marked in ink only you can read.',
      'The monastery bell rings once. The contracts are open.'],
    setups: ['A target in the {zone}.', 'Move silently through the {zone}.', 'The {zone} hides your next mark.'],
    beats: ['Silent and swift. Gone.', 'Not a footprint left in the snow.', 'The mark is struck from the list.'],
    boss: ['The final contract waits at the {zone}.'],
    end: ['Every contract is closed. The peaks keep your secrets.']
  },
  dragon: {
    name: 'Dragon Crags', cls: 'Dragonslayer', color: '#ff7a3a', unlock: 5,
    tagline: 'Walk into the fire.',
    ar: 3.4,
    zones: [['Ash Fields', .14], ['Lava River', .4], ['Scorched Ridge', .64], ["Dragon's Maw", .87]],
    spot: [27.4, 27.1], zoom: [150, 20, 360, 250],
    ranks: ['Ember', 'Flamewalker', 'Wyrmhunter', 'Dragonbane', 'Crag Sovereign'],
    intro: ['The ground trembles. Smoke rises from the crags, and the day’s work burns hot.',
      'Ash falls like snow. Every task is a step closer to the dragon’s lair.'],
    setups: ['You cross the {zone}.', 'Heat shimmers over the {zone}.', 'A drake guards the {zone}.'],
    beats: ['The flames part. You press on.', 'Scorched but standing. Done.', 'A roar echoes, then silence.'],
    boss: ["The dragon wakes in the {zone}."],
    end: ['The dragon bows its great head. The crags are yours tonight.']
  },
  necropolis: {
    name: 'Necropolis Swamps', cls: 'Necromancer', color: '#59d68c', unlock: 8,
    tagline: 'What is buried does not stay buried.',
    ar: 3.4,
    zones: [['Rotting Bog', .14], ['Crypt Gate', .4], ['Ghost Lanterns', .64], ['Lich Mausoleum', .87]],
    spot: [72.7, 88.9], zoom: [760, 400, 420, 260],
    ranks: ['Gravedigger', 'Bone Reader', 'Spirit Caller', 'Lich Hunter', 'Lord of the Mire'],
    intro: ['Green fog curls over the swamp. Old business rises from the mud today.',
      'Lanterns flicker among the graves. The dead have left you a to-do list.'],
    setups: ['Something stirs in the {zone}.', 'The spirits of the {zone} demand an offering.', 'Wade into the {zone}.'],
    beats: ['The spirit is laid to rest.', 'The fog thins. One less haunting.', 'The grave is quiet again.'],
    boss: ['The lich rises in the {zone}.'],
    end: ['The fog lifts. The swamp sleeps, and nothing walks tonight.']
  }
};
const REALM_IDS = Object.keys(REALMS);

/* ---------- paths (hero classes) ----------
   Each path has a home realm, a backstory, a passive power (always on)
   and an active power (once per day). Quests in your home realm give +50% XP. */
const CLASSES = {
  paladin: {
    name: 'Paladin', title: 'Path of the Light', home: 'cathedral', unlock: 1,
    blurb: 'Loyal and bright. Best at keeping promises to others.',
    story: 'You swore your vows on the Cathedral steps the morning the bells rang on their own. A paladin draws strength from promises kept, and you have made many. Each one you keep makes the light around you a little brighter.',
    passive: { name: 'Oathkeeper', desc: 'Clearing every quest in a day gives +20 bonus XP.' },
    active: { name: 'Blessing', kind: 'bless', desc: 'Your daily rituals earn double XP for the rest of today.' }
  },
  samurai: {
    name: 'Samurai', title: 'Path of the Blade', home: 'dojo', unlock: 1,
    blurb: 'Calm and exact. Best at daily practice and habits.',
    story: 'You swept the Dojo steps for three winters before the master let you hold a blade. You learned that mastery is one small thing done well, every single day. The cherry trees have watched you practise ever since.',
    passive: { name: 'Daily Kata', desc: 'Daily ritual quests give +50% XP.' },
    active: { name: 'Perfect Form', kind: 'perfect', desc: 'If you finish every quest today, gain a bonus worth half of today’s XP.' }
  },
  ranger: {
    name: 'Ranger', title: 'Path of the Wild', home: 'glade', unlock: 1,
    blurb: 'Patient and precise. Best at health and outdoor goals.',
    story: 'The elves of the Glade found you lost in the Ancient Grove as a child and raised you as their own. They taught you to track, to wait and to loose one perfect arrow. You still rise before the birds.',
    passive: { name: 'Early Bird', desc: 'The first quest you finish each day gives double XP.' },
    active: { name: "Hunter's Mark", kind: 'mark', desc: 'Your next finished hard or boss quest earns triple XP.' }
  },
  rogue: {
    name: 'Rogue', title: 'Path of the Shadow', home: 'hideout', unlock: 1,
    blurb: 'Quick and quiet. Best at clearing many small jobs.',
    story: 'You grew up in the Cavern Slums, where a hundred small jobs pay better than one big score. The Thieves’ Guild noticed how fast your hands were. Now the Guild sends the jobs to you.',
    passive: { name: 'Quick Hands', desc: 'Easy (one-dot) quests give +50% XP.' },
    active: { name: 'Pickpocket', kind: 'pickpocket', desc: 'After finishing 3 quests today, steal 10 XP per level.' }
  },
  knight: {
    name: 'Knight', title: 'Path of the Shield', home: 'knight', unlock: 1,
    blurb: 'Steadfast and disciplined. Best at long, grinding work.',
    story: 'You were a stable hand at the Bastion until the night raiders came and you held the gate alone until dawn. The old captain handed you her sword the next morning. Every task since has been a wall to hold.',
    passive: { name: 'Shield Wall', desc: 'Boss quests give +50% XP.' },
    active: { name: 'Rally the Banner', kind: 'rally', desc: 'Gain 5 XP for every quest you have already finished today.' }
  },
  mage: {
    name: 'Mage', title: 'Path of the Star', home: 'mage', unlock: 1,
    blurb: 'Curious and focused. Best at study and deep thinking.',
    story: 'You found a spellbook in the Sanctum’s flooded library, its pages somehow dry. Every spell inside was left half-written. Your work finishes them, one page at a time.',
    passive: { name: 'Arcane Study', desc: 'Hard (three-dot) quests give +30% XP.' },
    active: { name: 'Time Warp', kind: 'warp', desc: 'Your next finished quest earns double XP.' }
  },
  assassin: {
    name: 'Assassin', title: 'Path of the Unseen', home: 'assassin', unlock: 3,
    blurb: 'Silent and early. Best at doing the hard thing first.',
    story: 'No map shows the monastery high in the Assassin Peaks, and that is the point. Its masters taught you to strike before the world wakes. By the time others start their day, your hardest work is already done.',
    passive: { name: 'Silent Morning', desc: 'Quests finished before noon give +30% XP.' },
    active: { name: 'Mark for Death', kind: 'deathmark', desc: 'Your boss quest earns triple XP today.' }
  },
  dragonslayer: {
    name: 'Dragonslayer', title: 'Path of the Flame', home: 'dragon', unlock: 5,
    blurb: 'Fearless and stubborn. Best at the tasks you dread.',
    story: 'The dragon of the Crags burned your village and left you alive. That was its mistake. You walk into the fire every day, and every day it burns a little less.',
    passive: { name: 'Wyrmscale', desc: 'Hard and boss quests give +25% XP.' },
    active: { name: 'Dragonfire', kind: 'fire', desc: 'Your next 3 finished quests earn +50% XP.' }
  },
  necromancer: {
    name: 'Necromancer', title: 'Path of the Grave', home: 'necropolis', unlock: 8,
    blurb: 'Relentless. Best at finishing what others abandon.',
    story: 'In the Necropolis Swamps nothing stays buried, not even unfinished work. You learned to raise what others leave behind and make it serve you. Yesterday’s failures are tomorrow’s army.',
    passive: { name: 'Grave Patience', desc: 'Quests carried over from an earlier day give +50% XP.' },
    active: { name: 'Raise the Dead', kind: 'raise', desc: 'Bring back up to 5 unfinished quests from your most recent past day.' }
  }
};
const CLASS_IDS = Object.keys(CLASSES);
const HOME_BONUS = 0.5;
const classUnlocked = id => lvl(state.xp) >= CLASSES[id].unlock;
const pathOfRealm = realmId => CLASS_IDS.find(c => CLASSES[c].home === realmId);

/* ---------- character sprites ----------
   16×20 pixel-art hero built from layers: body → hair → headgear → weapon.
   Letters are colours: K outline, S/s skin, E eyes, H hair, C/c outfit, A trim/metal,
   B belt/boots, W blade, w wood, G glow, '.' = leave as is. */
const SPR_BASE = [
  '................', '................', '................',
  '.....KKKKKK.....', '....KSSSSSSK....', '...KSSSSSSSSK...', '...KSSSSSSSSK...',
  '...KSSESSESSK...', '...KSSSSSSSSK...', '....KSSssSSK....', '.....KKKKKK.....',
  '....KCCAACCK....', '...KCCCAACCCK...', '..KSKCCAACCKSK..', '..KSKCCCCCCKSK..',
  '..KKKBBBBBBKKK..', '....KCCCCCCK....', '....KCCKKCCK....', '....KccKKccK....', '....KBBKKBBK....'
];
const SPR_HAIR = {
  short: { 3: '.....KKKKKK.....', 4: '....KHHHHHHK....', 5: '...KHHHHHHHHK...', 6: '...KHSSSSSSHK...' },
  long: { 3: '.....KKKKKK.....', 4: '....KHHHHHHK....', 5: '...KHHHHHHHHK...', 6: '...KHSSSSSSHK...', 7: '..KHH......HHK..', 8: '..KHH......HHK..', 9: '..KHHK....KHHK..', 10: '...KHK....KHK...' },
  topknot: { 1: '.......KK.......', 2: '......KHHK......', 3: '.....KKHHKK.....', 4: '....KHHHHHHK....', 5: '...KHHHHHHHHK...', 6: '...KHSSSSSSHK...' },
  spiky: { 1: '....K..K..K.....', 2: '...KHKKHKKHK....', 3: '....KHHHHHHKK...', 4: '...KHHHHHHHHK...', 5: '...KHHHHHHHHK...', 6: '...KHSSSSSSHK...' },
  bald: { 3: '.....KKKKKK.....', 4: '....KSSSSSSK....' }
};
const SPR_HEAD = {   // headgear per path (drawn over hair)
  knight: { 2: '.....KKKKKK.....', 3: '....KAAAAAAK....', 4: '...KAAAAAAAAK...', 5: '...KAAAAAAAAK...', 6: '...KAAAAAAAAK...', 7: '...KAKKKKKKAK...', 8: '...KA......AK...', 1: '.......KK.......', 0: '......KCCK......' },
  dragonslayer: { 1: '..KK........KK..', 2: '..KAK.KKKK.KAK..', 3: '...KKAAAAAAKK...', 4: '...KAAAAAAAAK...', 5: '...KAAAAAAAAK...', 6: '...KAKSSSSKAK...' },
  mage: { 0: '.......KK.......', 1: '......KCCK......', 2: '.....KCCCCK.....', 3: '....KCCAACCK....', 4: '..KKKKKKKKKKKK..', 5: '...KHHHHHHHHK...' },
  rogue: { 2: '.....KKKKKK.....', 3: '....KCCCCCCK....', 4: '...KCCCCCCCCK...', 5: '...KCHHHHHHCK...', 6: '...KC......CK...', 7: '...KC......CK...', 8: '...KCccccccCK...', 9: '....KccccccK....' },
  assassin: { 2: '.....KKKKKK.....', 3: '....KCCCCCCK....', 4: '...KCCCCCCCCK...', 5: '...KCCCCCCCCK...', 6: '...KC......CK...', 7: '...KC......CK...', 8: '...KCccccccCK...', 9: '....KccccccK....' },
  ranger: { 2: '.....KKKKKK.....', 3: '....KCCCCCCK....', 4: '...KCCCCCCCCK...', 5: '...KCHHHHHHCK...', 6: '...KC......CK...', 7: '...KC......CK...', 8: '...KC......CK...' },
  necromancer: { 1: '.....KKKKKK.....', 2: '....KCCCCCCK....', 3: '...KCCCCCCCCK...', 4: '...KCKKKKKKCK...', 5: '...KCK....KCK...', 6: '...KCK....KCK...', 7: '...KCKGKKGKCK...', 8: '...KCK....KCK...', 9: '...KCCK..KCCK...' },
  samurai: { 5: '...KAAAAAAAAK...' },
  paladin: { 0: '.....AAAAAA.....', 1: '....A......A....' }
};
const SPR_WEAPON = {   // [row, col, letter]
  sword: [[4, 14, 'W'], [5, 14, 'W'], [6, 14, 'W'], [7, 14, 'W'], [8, 14, 'W'], [9, 14, 'W'], [10, 14, 'W'], [11, 13, 'A'], [11, 14, 'A'], [11, 15, 'A'], [12, 14, 'w']],
  greatsword: [[2, 14, 'W'], [3, 14, 'W'], [4, 14, 'W'], [5, 14, 'W'], [6, 14, 'W'], [7, 14, 'W'], [8, 14, 'W'], [9, 14, 'W'], [10, 14, 'W'], [11, 13, 'A'], [11, 14, 'A'], [11, 15, 'A'], [12, 14, 'w']],
  staff: [[2, 14, 'G'], [3, 13, 'G'], [3, 15, 'G'], [3, 14, 'A'], [4, 14, 'w'], [5, 14, 'w'], [6, 14, 'w'], [7, 14, 'w'], [8, 14, 'w'], [9, 14, 'w'], [10, 14, 'w'], [11, 14, 'w'], [12, 14, 'w'], [16, 14, 'w'], [17, 14, 'w'], [18, 14, 'w']],
  scythe: [[2, 12, 'W'], [2, 13, 'W'], [3, 11, 'W'], [3, 14, 'w'], [4, 14, 'w'], [5, 14, 'w'], [6, 14, 'w'], [7, 14, 'w'], [8, 14, 'w'], [9, 14, 'w'], [10, 14, 'w'], [11, 14, 'w'], [12, 14, 'w'], [16, 14, 'w'], [17, 14, 'w'], [18, 14, 'w']],
  bow: [[7, 1, 'w'], [8, 0, 'w'], [9, 0, 'w'], [10, 0, 'w'], [11, 0, 'w'], [12, 0, 'w'], [13, 0, 'w'], [14, 0, 'w'], [15, 1, 'w'], [8, 1, 'A'], [9, 1, 'A'], [10, 1, 'A'], [11, 1, 'A'], [12, 1, 'A'], [13, 1, 'A'], [14, 1, 'A']],
  daggers: [[11, 2, 'W'], [12, 2, 'W'], [11, 13, 'W'], [12, 13, 'W']],
  katana: [[3, 15, 'W'], [4, 15, 'W'], [5, 14, 'W'], [6, 14, 'W'], [7, 14, 'W'], [8, 14, 'W'], [9, 14, 'W'], [10, 14, 'W'], [11, 14, 'A'], [12, 14, 'B']],
  hammer: [[6, 13, 'A'], [6, 14, 'A'], [6, 15, 'A'], [7, 13, 'A'], [7, 14, 'A'], [7, 15, 'A'], [8, 14, 'w'], [9, 14, 'w'], [10, 14, 'w'], [11, 14, 'w'], [12, 14, 'w']]
};
const CLASS_LOOK = {   // outfit colours + weapon + whether the headgear hides the hair
  paladin: { C: '#efe6cf', c: '#c9bb94', A: '#e8c675', B: '#8a6a32', weapon: 'hammer' },
  samurai: { C: '#b8323f', c: '#7e1f2a', A: '#f1e3c4', B: '#2b1d1a', weapon: 'katana' },
  ranger: { C: '#3f7a3a', c: '#2b5528', A: '#a8d08d', B: '#6b4a2b', weapon: 'bow' },
  rogue: { C: '#3a2a3e', c: '#241a28', A: '#b8323f', B: '#1a1420', weapon: 'daggers' },
  knight: { C: '#3e5fae', c: '#2a427c', A: '#c9d2e3', B: '#4a3a2a', weapon: 'sword' },
  mage: { C: '#5b3aa8', c: '#3e2775', A: '#e8c675', B: '#2b1d4a', weapon: 'staff' },
  assassin: { C: '#d9dee8', c: '#9aa3b5', A: '#4a5568', B: '#2b2f3a', weapon: 'daggers' },
  dragonslayer: { C: '#8a3a1e', c: '#5e2512', A: '#ff9a4a', B: '#2b1a12', weapon: 'greatsword' },
  necromancer: { C: '#2a2536', c: '#17141f', A: '#59d68c', B: '#100d16', weapon: 'scythe', G: '#59d68c' }
};
const SKINS = [['#f6d7b8', '#ddb08a'], ['#e8b98f', '#c99268'], ['#c68a5c', '#a06a40'], ['#8d5a3a', '#6e4129'], ['#5c3a24', '#432a18']];
const HAIR_COLORS = ['#2b1d16', '#6b4226', '#c98b3a', '#e8d18a', '#b8b8c4', '#c0392b', '#3b5bdb', '#8e44ad'];
const HAIR_STYLES = [['short', 'Short'], ['long', 'Long'], ['topknot', 'Top knot'], ['spiky', 'Spiky'], ['bald', 'Bald']];
const DEFAULT_LOOK = { skin: 1, hair: "short", hairColor: 1, outfit: 0, pet: 0 };
/* The heroes: one character per path from the class sheet, with a portrait and attack/skill poses.
   Outfits (look.outfit 1..12) swap the hero's look; 0 = the path's own outfit. */
const HERO_ART = cls => ({ idle: `assets/heroes/${cls}-idle.png`, portrait: `assets/heroes/${cls}-portrait.png`,
  attack: `assets/heroes/${cls}-attack.png`, skill: `assets/heroes/${cls}-skill.png` });
const OUTFITS = [
  ['Casual', 'assets/outfits/var-1.png'], ['Winter', 'assets/outfits/var-2.png'], ['Summer', 'assets/outfits/var-3.png'],
  ['Royal', 'assets/outfits/var-4.png'], ['Cyberpunk', 'assets/outfits/var-5.png'], ['Stealth', 'assets/outfits/var-6.png'],
  ['Shadow', 'assets/outfits/skin-1.png'], ['Royal Knight', 'assets/outfits/skin-2.png'], ['Rogue Cloak', 'assets/outfits/skin-3.png'],
  ['Mage Robes', 'assets/outfits/skin-4.png'], ['Samurai Garb', 'assets/outfits/skin-5.png'], ['Starfall', 'assets/outfits/skin-6.png']
].map(([name, img], i) => ({ id: i + 1, name, img }));
const PETS = [['Shadow', 'A loyal grey wolf pup'], ['Duskwing', 'A baby shadow dragon'], ['Blip', 'A cheerful slime'], ['Starpaw', 'A cat made of starlight'], ['Frostkit', 'An ice-spirit kitten'],
  ['Pip', 'A penguin in a red scarf'], ['Pebble', 'A tiny stone golem'], ['Ember', 'A baby phoenix'], ['Duchess', 'A cat who wears a crown'], ['Wisp', 'A friendly ghost light']]
  .map(([name, desc], i) => ({ id: i + 1, name, desc, img: `assets/pets2/pet-${i + 1}.png` }));
/* ---------- levels ----------
   Every level is a chapter of the story and brings rewards: outfits, companions, realms (with their paths)
   and treasure. Outfits and companions not listed at level 1 are earned here. */
const LEVELS = [
  { lv: 1, title: 'The Call', story: 'A letter sealed in violet wax finds you: something stirs beyond the Dragon Crags, and the realms need a hero who finishes what they start.',
    rewards: [['outfit', 1], ['pet', 3]] },
  { lv: 2, title: 'First Steps', story: 'Your first quests are done. In the taverns of the Vale, people start to say a new name: yours.',
    rewards: [['outfit', 3], ['pet', 1]] },
  { lv: 3, title: 'Into the Peaks', story: 'A hooded monk finds you at dawn and offers to teach you the arts of the Unseen, high in the Assassin Peaks.',
    rewards: [['realm', 'assassin'], ['outfit', 6]] },
  { lv: 4, title: 'The Merchant’s Debt', story: 'A merchant you once helped repays you in rare goods and a small, waddling friend.',
    rewards: [['pet', 6], ['outfit', 2], ['item', 14]] },
  { lv: 5, title: 'Smoke on the Horizon', story: 'At night the Dragon Crags glow red. You are finally strong enough to go there.',
    rewards: [['realm', 'dragon'], ['pet', 2]] },
  { lv: 6, title: 'Shadows Gather', story: 'Strange shadows follow travellers on the old roads. You learn to wear them like a cloak.',
    rewards: [['outfit', 7], ['pet', 5]] },
  { lv: 7, title: 'Neon Rumours', story: 'Below the Rogue’s Hideout, a hidden city of neon light hums. Its people trade in style, and in secrets.',
    rewards: [['outfit', 5], ['pet', 7]] },
  { lv: 8, title: 'The Restless Dead', story: 'The Necropolis Swamps call to you. The dead remember unfinished work, and now so do you.',
    rewards: [['realm', 'necropolis'], ['pet', 10]] },
  { lv: 9, title: 'The Guild of Masks', story: 'The Thieves’ Guild and the Mage’s Sanctum both send gifts, each hoping you will join them.',
    rewards: [['outfit', 9], ['outfit', 10]] },
  { lv: 10, title: 'A Seat at Court', story: 'The Queen of the Vale invites you to court and names you her Champion. The crowd cheers your name.',
    rewards: [['outfit', 4], ['pet', 4], ['item', 4]] },
  { lv: 11, title: 'The Old Master', story: 'A retired sword saint hands you her travelling clothes, and her very particular cat.',
    rewards: [['outfit', 11], ['pet', 9]] },
  { lv: 12, title: 'Knight of the Realm', story: 'Your deeds are carved into the great wall of the Knight’s Bastion, beside the heroes of old.',
    rewards: [['outfit', 8], ['item', 19]] },
  { lv: 13, title: 'Phoenix Feather', story: 'An egg you found long ago finally hatches. A tiny phoenix chirps and settles on your shoulder.',
    rewards: [['pet', 8]] },
  { lv: 14, title: 'The Last Gate', story: 'The road to the heart of the Crags opens. Every realm you have saved sends you its blessing.',
    rewards: [['item', 21], ['item', 6]] },
  { lv: 15, title: 'Starfall', story: 'The stars answer your call. You are a Legend of the Realms, and your story will be told for a thousand years.',
    rewards: [['outfit', 12]] }
];
const REWARD_LV = { outfit: {}, pet: {} };
LEVELS.forEach(L => L.rewards.forEach(([t, id]) => { if (REWARD_LV[t]) REWARD_LV[t][id] = L.lv; }));
const outfitUnlocked = id => !id || lvl(state.xp) >= (REWARD_LV.outfit[id] || 1) || state.look.outfit === id;
const petUnlocked = id => !id || lvl(state.xp) >= (REWARD_LV.pet[id] || 1) || state.look.pet === id;

/* Expressions used in messages. */
const FACES = { calm: 'assets/faces/face-1.png', happy: 'assets/faces/face-2.png', shock: 'assets/faces/face-3.png', proud: 'assets/faces/face-4.png', sad: 'assets/faces/face-5.png', sleepy: 'assets/faces/face-6.png' };
const petImg = (look, cls) => look && look.pet && PETS[look.pet - 1] ? `<img class="pet ${cls || ''}" src="${PETS[look.pet - 1].img}" alt="${esc(PETS[look.pet - 1].name)}">` : '';

function spriteGrid(cls, look) {
  const g = SPR_BASE.map(r => r.split(''));
  const put = (rows) => Object.keys(rows).forEach(y => rows[y].split('').forEach((ch, x) => { if (ch !== '.') g[y][x] = ch; }));
  put(SPR_HAIR[look.hair] || SPR_HAIR.short);
  if (cls && SPR_HEAD[cls]) put(SPR_HEAD[cls]);
  if (cls) SPR_WEAPON[CLASS_LOOK[cls].weapon].forEach(([y, x, ch]) => { g[y][x] = ch; });
  return g;
}
function spriteSvg(cls, look, cssClass) {
  look = Object.assign({}, DEFAULT_LOOK, look || {});
  if (look.outfit && OUTFITS[look.outfit - 1]) return `<img class="sprite avatar ${cssClass || ''}" src="${OUTFITS[look.outfit - 1].img}" alt="">`;
  if (cls) return `<img class="sprite avatar ${cssClass || ''}" src="${HERO_ART(cls).idle}" alt="">`;
  const L = cls ? CLASS_LOOK[cls] : { C: '#5a5470', c: '#3e3a52', A: '#a99fc6', B: '#2b263a' };
  const skin = SKINS[look.skin] || SKINS[1];
  const pal = { K: '#120d1c', S: skin[0], s: skin[1], E: '#120d1c', H: HAIR_COLORS[look.hairColor] || HAIR_COLORS[1],
    C: L.C, c: L.c, A: L.A, B: L.B, W: '#e3e8f2', w: '#7a5230', G: L.G || '#b69cff' };
  const g = spriteGrid(cls, look);
  let rects = '';
  g.forEach((row, y) => row.forEach((ch, x) => { if (ch !== '.' && pal[ch]) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[ch]}"/>`; }));
  return `<svg class="sprite ${cssClass || ''}" viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
const heroSprite = (cls, cssClass) => spriteSvg(cls === undefined ? state.cls : cls, state.look, cssClass);
const PLAYABLE_ORDER = ['cathedral', 'dojo', 'glade', 'hideout', 'knight', 'mage', 'assassin', 'dragon', 'necropolis'];

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => typeof s === 'string' ? s.trim().slice(0, n) : '';
const pick = a => a[Math.floor(Math.random() * a.length)];
const uid = () => Math.random().toString(36).slice(2, 9);
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dkey(new Date());
const lvl = xp => Math.floor(Math.sqrt(xp / 30)) + 1;
const floorXp = l => 30 * (l - 1) * (l - 1);
const isHome = realmId => !!state.cls && CLASSES[state.cls].home === realmId;
const xpFor = (diff, boss) => diff * 10 * (boss ? 2 : 1);   // base XP; powers apply when a quest is finished
const fill = (tpl, task, zone) => tpl.replace('{task}', lowerFirst(task)).replace('{zone}', zone);
function lowerFirst(t) { return t && /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; }
function rankOf(realmId, xp) {
  const r = REALMS[state.cls ? CLASSES[state.cls].home : realmId];
  return r.ranks[Math.min(lvl(xp) - 1, r.ranks.length - 1)];
}
function classThumb(cls) { return realmThumb(CLASSES[cls].home); }
function isUnlocked(id) { return lvl(state.xp) >= REALMS[id].unlock; }

/* Show one region of the world map. With `ar` (box width/height), the box is filled
   edge to edge and centred on the region vertically; without it, the region's own shape is used. */
function zoomStyle(id, ar) {
  const [x, y, w, h0] = REALMS[id].zoom;
  const h = ar ? w / ar : h0;
  const top = Math.min(Math.max(0, y + h0 / 2 - h / 2), MAP_H - h);
  const sx = MAP_W / w * 100;
  const px = MAP_W === w ? 0 : x / (MAP_W - w) * 100;
  const py = MAP_H <= h ? 0 : top / (MAP_H - h) * 100;
  return `background-size:${sx}% auto;background-position:${px}% ${py}%`;
}
function realmThumb(id, cls) {
  const r = REALMS[id];
  return r.crest ? `<img class="${cls || ''}" src="${r.crest}" alt="">`
    : `<div class="zoom ${cls || ''}" style="${zoomStyle(id)}"></div>`;
}

/* ---------- state ---------- */
function blank() {
  return { v: 1, name: "Wanderer", cls: null, look: Object.assign({}, DEFAULT_LOOK), realm: 'cathedral', xp: 0, day: null, history: [], rituals: [], seenUnlocks: [], bestStreak: 0 };
}
function normalize(s) {
  const b = blank();
  if (!s || typeof s !== 'object') return b;
  return {
    v: 1,
    name: typeof s.name === 'string' && s.name.trim() ? s.name.slice(0, 24) : b.name,
    cls: CLASSES[s.cls] ? s.cls : null,
    look: s.look && typeof s.look === "object" ? { skin: SKINS[s.look.skin] ? s.look.skin : 1, hair: SPR_HAIR[s.look.hair] ? s.look.hair : "short", hairColor: HAIR_COLORS[s.look.hairColor] ? s.look.hairColor : 1,
      outfit: OUTFITS[s.look.outfit - 1] ? s.look.outfit : 0, pet: PETS[s.look.pet - 1] ? s.look.pet : 0 } : Object.assign({}, DEFAULT_LOOK),
    items: s.items && typeof s.items === 'object' ? s.items : {},
    realm: REALMS[s.realm] ? s.realm : b.realm,
    xp: Number.isFinite(s.xp) ? Math.max(0, s.xp) : 0,
    day: s.day && Array.isArray(s.day.quests) && REALMS[s.day.realm] ? s.day : null,
    history: Array.isArray(s.history) ? s.history.slice(-365) : [],
    rituals: Array.isArray(s.rituals) ? s.rituals.filter(x => typeof x === 'string').slice(0, 10) : [],
    seenUnlocks: Array.isArray(s.seenUnlocks) ? s.seenUnlocks : [],
    bestStreak: Number.isFinite(s.bestStreak) ? s.bestStreak : 0,
    trial: s.trial && typeof s.trial.date === 'string' && Number.isFinite(s.trial.score) ? s.trial : null,
    seenLevel: Number.isFinite(s.seenLevel) ? s.seenLevel : null
  };
}
let state = (() => { try { return normalize(JSON.parse(localStorage.getItem(SAVE_KEY))); } catch (e) { return blank(); } })();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { } }
function getKey() { try { return localStorage.getItem(API_KEY_KEY) || ''; } catch (e) { return ''; } }
function setKey(k) { try { k ? localStorage.setItem(API_KEY_KEY, k) : localStorage.removeItem(API_KEY_KEY); } catch (e) { } }

const ui = {
  view: !state.cls ? 'hero'
    : ['map', 'journey', 'games', 'chronicle', 'settings', 'hero'].includes(location.hash.slice(1)) ? location.hash.slice(1)
    : (state.day ? 'journey' : 'map'),
  pickCls: state.cls || null, look: Object.assign({}, state.look), heroName: state.name === 'Wanderer' ? '' : state.name,
  mapSel: state.realm,
  draft: '', addDraft: '', useRituals: true, sugShuffle: 0,
  busy: false, error: '', confirmEnd: false, confirmReset: false, focus: ''
};

/* ---------- day lifecycle ---------- */
const questsXp = d => d.quests.reduce((n, q) => n + (q.done ? (q.earned != null ? q.earned : q.xp) : 0), 0);
const earned = d => questsXp(d) + (d.bonusXp || 0) + (d.clearXp || 0);
function power(d) {
  if (!d.power || typeof d.power !== 'object') d.power = { used: false, armed: false, left: 0 };
  return d.power;
}
function archive() {
  const d = state.day; if (!d) return;
  const left = d.quests.filter(q => !q.done).map(q => q.task).slice(0, 10);
  const entry = { date: d.date, realm: d.realm, done: d.quests.filter(q => q.done).length, total: d.quests.length, xp: earned(d), left };
  state.history = state.history.filter(h => h.date !== d.date).concat(entry).slice(-365);
  state.day = null;
}
function rollover() { if (state.day && state.day.date !== today()) { archive(); save(); } }
function streak() {
  const days = new Set(state.history.filter(h => h.done > 0).map(h => h.date));
  if (state.day && state.day.quests.some(q => q.done)) days.add(state.day.date);
  const d = new Date(); if (!days.has(dkey(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (days.has(dkey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- story: stock text ---------- */
function stockPlan(tasks, realmId) {
  const r = REALMS[realmId];
  const longest = tasks.reduce((b, t, i) => t.length > tasks[b].length ? i : b, 0);
  return {
    ai: false, intro: pick(r.intro), epilogue: pick(r.end), boss: tasks.length > 1 ? longest : -1,
    quests: tasks.map((t, i) => ({ title: t.length > 42 ? t.slice(0, 40) + '…' : t, setup: null, beat: pick(r.beats), diff: i === longest && tasks.length > 1 ? 3 : 2 }))
  };
}

/* ---------- story: Claude (optional, needs your own API key) ---------- */
let sdkPromise = null;
function loadSdk() {
  if (!sdkPromise) sdkPromise = import('https://esm.sh/@anthropic-ai/sdk').then(m => m.default || m.Anthropic);
  return sdkPromise;
}
async function aiPlan(tasks, realmId) {
  const key = getKey(); if (!key) return null;
  const r = REALMS[realmId];
  const Anthropic = await loadSdk();
  const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
  const list = tasks.map((t, i) => (i + 1) + '. ' + t).join('\n');
  const prompt =
    `You narrate a daily quest game. Realm: ${r.name} (${r.tagline}). Zones along today's path, in order: ${r.zones.map(z => z[0]).join(' → ')}. Hero: ${state.name}, a ${r.cls}.\n` +
    `Turn these real tasks into quests. Keep what each task actually is obvious; do not invent new work.\n${list}\n\n` +
    `Reply with ONLY a JSON object, no markdown fences: {"intro":"2 sentences setting the day","quests":[{"i":1,"title":"max 6 words","setup":"1 short sentence, second person","beat":"1-2 short sentences of payoff once done","diff":2}],"boss":1,"epilogue":"2 sentences for when every quest is done"}. ` +
    `diff is 1 (easy), 2 (medium) or 3 (hard). boss is the i of the hardest task${tasks.length < 2 ? ' (use 0 for none)' : ''}. One quest object per task, in order.`;
  const res = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: prompt }]
  });
  if (res.stop_reason === 'refusal') throw new Error('refused');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const m = text.match(/\{[\s\S]*\}/); if (!m) throw new Error('no JSON');
  const out = JSON.parse(m[0]);
  const qs = Array.isArray(out.quests) ? out.quests : [];
  if (!qs.length) throw new Error('empty');
  const by = {}; qs.forEach(q => { if (q && q.i) by[q.i] = q; });
  const fb = stockPlan(tasks, realmId);
  const quests = tasks.map((t, i) => {
    const q = by[i + 1] || {}, f = fb.quests[i];
    return { title: clip(q.title, 60) || f.title, setup: clip(q.setup, 260) || null, beat: clip(q.beat, 320) || f.beat, diff: [1, 2, 3].includes(+q.diff) ? +q.diff : 2 };
  });
  let boss = Number(out.boss) - 1;
  if (!(boss >= 0 && boss < tasks.length) || tasks.length < 2) boss = tasks.length < 2 ? -1 : quests.reduce((b, q, i) => q.diff > quests[b].diff ? i : b, 0);
  return { ai: true, intro: clip(out.intro, 360) || fb.intro, epilogue: clip(out.epilogue, 360) || fb.epilogue, boss, quests };
}
async function plan(tasks, realmId) {
  if (getKey()) {
    try { const p = await aiPlan(tasks, realmId); if (p) return p; }
    catch (e) { ui.error = 'Claude couldn’t write the story (' + (e && (e.status || e.message) || 'error') + '), so this uses stock text.'; }
  }
  return stockPlan(tasks, realmId);
}

/* Assign zones: quests walk the path left→right, the boss stands at the last zone. */
function assignZones(day) {
  const zones = REALMS[day.realm].zones.length;
  const normal = day.quests.filter(q => !q.boss);
  const lastNormalZone = day.quests.some(q => q.boss) ? Math.max(0, zones - 2) : zones - 1;
  normal.forEach((q, k) => { q.zone = normal.length === 1 ? 0 : Math.round(k * lastNormalZone / (normal.length - 1)); });
  day.quests.forEach(q => { if (q.boss) q.zone = zones - 1; });
}
function setupText(q, realmId) {
  if (q.setup) return q.setup;
  const r = REALMS[realmId];
  const tpl = q.boss ? r.boss[q.seed % r.boss.length] : r.setups[q.seed % r.setups.length];
  return fill(tpl, q.task, r.zones[q.zone][0]);
}
function mkQuest(task, q, boss) {
  return { id: uid(), task, title: q.title, setup: q.setup, beat: q.beat, diff: q.diff, boss: !!boss, xp: xpFor(q.diff, boss), done: false, zone: 0, seed: Math.floor(Math.random() * 1000) };
}

/* ---------- powers ----------
   award() works out what a quest is worth right now and why.
   With commit=true it also uses up any armed active power. */
function award(q, d, commit) {
  const cls = state.cls, p = power(d), reasons = [];
  let add = 0, mult = 1, consumed = null;
  if (isHome(d.realm)) { add += HOME_BONUS; reasons.push('+50% home realm'); }
  const hard = q.diff === 3, othersDone = d.quests.some(x => x.done && x.id !== q.id);
  const passive = {
    paladin: null,
    samurai: q.ritual ? [0.5, 'Daily Kata +50%'] : null,
    ranger: !othersDone ? [1, 'Early Bird +100%'] : null,
    rogue: q.diff === 1 ? [0.5, 'Quick Hands +50%'] : null,
    knight: q.boss ? [0.5, 'Shield Wall +50%'] : null,
    mage: hard ? [0.3, 'Arcane Study +30%'] : null,
    assassin: new Date().getHours() < 12 ? [0.3, 'Silent Morning +30%'] : null,
    dragonslayer: hard || q.boss ? [0.25, 'Wyrmscale +25%'] : null,
    necromancer: q.carried ? [0.5, 'Grave Patience +50%'] : null
  }[cls];
  if (passive) { add += passive[0]; reasons.push(passive[1]); }
  const kind = cls && CLASSES[cls].active.kind;
  if (p.armed) {
    if (kind === 'warp') { mult *= 2; reasons.push('Time Warp ×2'); consumed = 'warp'; }
    else if (kind === 'mark' && (hard || q.boss)) { mult *= 3; reasons.push("Hunter's Mark ×3"); consumed = 'mark'; }
    else if (kind === 'deathmark' && q.boss) { mult *= 3; reasons.push('Mark for Death ×3'); consumed = 'deathmark'; }
    else if (kind === 'bless' && q.ritual) { mult *= 2; reasons.push('Blessing ×2'); }
    else if (kind === 'fire' && p.left > 0) { add += 0.5; reasons.push('Dragonfire +50%'); consumed = 'fire'; }
  }
  if (commit && consumed) {
    if (consumed === 'fire') { p.left -= 1; if (p.left <= 0) p.armed = false; }
    else p.armed = false;
  }
  return { xp: Math.round(q.xp * (1 + add) * mult), reasons, consumed };
}

/* What the active power button should say/do right now. */
function powerStatus(d) {
  const c = CLASSES[state.cls], p = power(d), done = d.quests.filter(q => q.done).length;
  if (p.armed) {
    const waiting = { warp: 'Active: your next finished quest earns double XP.', mark: 'Active: waiting for a hard or boss quest.',
      deathmark: 'Active: your boss quest earns triple XP.', bless: 'Active: rituals earn double XP today.',
      fire: `Active: ${p.left} quest${p.left === 1 ? '' : 's'} left with +50% XP.`, perfect: 'Active: finish every quest for the bonus.' };
    return { can: false, label: waiting[c.active.kind] || 'Active' };
  }
  if (p.used) return { can: false, label: 'Used today. It recharges tomorrow.' };
  switch (c.active.kind) {
    case 'rally': return done ? { can: true, label: `Use now for +${5 * done} XP` } : { can: false, label: 'Finish a quest first.' };
    case 'pickpocket': return done >= 3 ? { can: true, label: `Use now for +${10 * lvl(state.xp)} XP` } : { can: false, label: `Finish ${3 - done} more quest${3 - done === 1 ? '' : 's'} first.` };
    case 'raise': return raiseSource() ? { can: true, label: 'Use now' } : { can: false, label: 'No unfinished quests from past days.' };
    case 'deathmark': return d.quests.some(q => q.boss && !q.done) ? { can: true, label: 'Use now' } : { can: false, label: 'No unfinished boss quest today.' };
    case 'bless': return d.quests.some(q => q.ritual && !q.done) ? { can: true, label: 'Use now' } : { can: false, label: 'No unfinished rituals today.' };
    default: return { can: true, label: 'Use now' };
  }
}
function raiseSource() {
  for (let i = state.history.length - 1; i >= 0; i--) {
    const h = state.history[i];
    if (h.date !== today() && Array.isArray(h.left) && h.left.length) return h;
  }
  return null;
}
function usePower() {
  const d = state.day; if (!d || !state.cls) return;
  const st = powerStatus(d); if (!st.can) return;
  const c = CLASSES[state.cls], p = power(d), before = lvl(state.xp);
  const done = d.quests.filter(q => q.done).length;
  p.used = true;
  switch (c.active.kind) {
    case 'rally': case 'pickpocket': {
      const x = c.active.kind === 'rally' ? 5 * done : 10 * lvl(state.xp);
      d.bonusXp = (d.bonusXp || 0) + x; state.xp += x;
      toast(c.active.name + '! +' + x + ' XP'); break;
    }
    case 'raise': {
      const h = raiseSource(); const tasks = h.left.slice(0, 5);
      h.left = h.left.slice(tasks.length);
      const sp = stockPlan(tasks, d.realm), zones = REALMS[d.realm].zones.length;
      const bi = d.quests.findIndex(x => x.boss);
      tasks.forEach((t, i) => {
        const q = mkQuest(t, sp.quests[i], false); q.carried = true; q.zone = Math.max(0, zones - 2);
        if (bi >= 0) d.quests.splice(bi, 0, q); else { q.zone = zones - 1; d.quests.push(q); }
      });
      if (d.clearXp) { state.xp = Math.max(0, state.xp - d.clearXp); d.clearXp = 0; }
      toast('The dead rise! ' + tasks.length + ' quest' + (tasks.length === 1 ? '' : 's') + ' from ' + h.date + ' returned.'); break;
    }
    case 'fire': p.armed = true; p.left = 3; toast('Dragonfire! Your next 3 quests burn hotter.'); break;
    default: p.armed = true; toast(c.active.name + ' is active!');
  }
  save(); render();
}
function clearBonus(d) {
  let x = 0;
  if (state.cls === 'paladin') x += 20;
  const p = power(d);
  if (state.cls === 'samurai' && p.armed) x += Math.round(questsXp(d) * 0.5);
  return x;
}

async function startDay() {
  let tasks = ui.draft.split('\n').map(s => s.trim()).filter(Boolean);
  if (ui.useRituals) tasks = state.rituals.filter(r => !tasks.includes(r)).concat(tasks);
  tasks = tasks.slice(0, 12);
  if (!tasks.length || ui.busy) return;
  const realm = state.realm;
  ui.busy = true; ui.error = ''; render();
  const p = await plan(tasks, realm);
  const quests = tasks.map((t, i) => { const q = mkQuest(t, p.quests[i], i === p.boss); if (state.rituals.includes(t)) q.ritual = true; return q; });
  const ordered = quests.filter(q => !q.boss).concat(quests.filter(q => q.boss));
  state.day = { date: today(), realm, intro: p.intro, epilogue: p.epilogue, ai: p.ai, quests: ordered, power: { used: false, armed: false, left: 0 }, bonusXp: 0, clearXp: 0 };
  assignZones(state.day);
  ui.draft = ''; ui.busy = false; save(); render();
}
async function addQuest(text) {
  const fromBox = text == null;
  const t = (fromBox ? ui.addDraft : text).trim(); if (!t || ui.busy || !state.day) return;
  if (state.day.quests.some(q => q.task.toLowerCase() === t.toLowerCase())) { toast('That quest is already on today’s list'); return; }
  ui.busy = true; ui.error = ''; render();
  const p = await plan([t], state.day.realm);
  const q = mkQuest(t, p.quests[0], false);
  if (state.rituals.includes(t)) q.ritual = true;
  const zones = REALMS[state.day.realm].zones.length;
  q.zone = Math.max(0, zones - 2);
  const bi = state.day.quests.findIndex(x => x.boss);
  if (bi >= 0) state.day.quests.splice(bi, 0, q); else { q.zone = zones - 1; state.day.quests.push(q); }
  if (fromBox) { ui.addDraft = ''; ui.focus = 'add'; }
  ui.busy = false; save(); render();
  if (!fromBox) toast('Quest added: ' + q.title);
}
function toggle(id) {
  const d = state.day; const q = d && d.quests.find(x => x.id === id); if (!q) return;
  const before = lvl(state.xp), zoneBefore = reachedZoneOf(d);
  const p = power(d);
  if (!q.done) {
    const a = award(q, d, true);
    q.done = true; q.earned = a.xp; q.reasons = a.reasons; q.consumed = a.consumed;
    state.xp += a.xp;
    if (d.quests.every(x => x.done) && !d.clearXp) { d.clearXp = clearBonus(d); state.xp += d.clearXp; }
  } else {
    // Undo: take back the XP and give back any power this quest used up.
    state.xp = Math.max(0, state.xp - (q.earned != null ? q.earned : q.xp));
    if (q.consumed === 'fire') { p.armed = true; p.left = (p.left || 0) + 1; }
    else if (q.consumed) p.armed = true;
    if (d.clearXp) { state.xp = Math.max(0, state.xp - d.clearXp); d.clearXp = 0; }
    q.done = false; q.earned = null; q.reasons = null; q.consumed = null;
  }
  state.bestStreak = Math.max(state.bestStreak, streak());
  ui.focus = 'q-' + id;
  const after = lvl(state.xp);
  const newly = REALM_IDS.filter(r => REALMS[r].unlock > 1 && isUnlocked(r) && !state.seenUnlocks.includes(r));
  newly.forEach(r => state.seenUnlocks.push(r));
  if (q.done) {
    if (d.quests.every(x => x.done)) toast('Day cleared! +' + earned(d) + ' XP' + (d.clearXp ? ' (incl. +' + d.clearXp + ' clear bonus)' : ''));
    else toast((q.boss ? 'Boss defeated! ' : '') + '+' + q.earned + ' XP' + (q.reasons.length ? ' · ' + q.reasons.join(', ') : ''));
    if (d.quests.every(x => x.done)) confetti();
    const games = d.games || {};
    if (d.quests.every(x => x.done) && games.boss == null) setTimeout(() => { if (state.day === d && !game) openGame('boss'); }, 1400);
    else {
      const fresh = encounters(d).find(e => e.kind === 'zone' && e.open && e.zone > zoneBefore && e.score == null);
      // A new place on the path was reached: open its minigame right away (the player can choose "Not now").
      if (fresh) setTimeout(() => { if (state.day === d && !game) openGame(fresh.key); }, 1100);
    }
  }
  save(); render();
}
function cycleDiff(id) {
  const q = state.day && state.day.quests.find(x => x.id === id); if (!q || q.done) return;
  q.diff = q.diff % 3 + 1; q.xp = xpFor(q.diff, q.boss); ui.focus = 'd-' + id; save(); render();
}
function removeQuest(id) {
  const d = state.day; if (!d) return;
  const q = d.quests.find(x => x.id === id); if (!q || q.done) return;
  d.quests = d.quests.filter(x => x.id !== id);
  if (!d.quests.length) state.day = null;
  save(); render();
}

/* ---------- minigames ----------
   Five game types ("engines"):
     timing – strike while the marker is inside the glowing zone
     memory – watch a sequence light up, then repeat it
     whack  – hit targets as they pop up, before they vanish
     pairs  – flip cards to find matching pairs, with limited mistakes
     spell  – enter an arrow combo before the timer runs out
   Every realm has two games (a and b). Encounters along the path alternate between them,
   and boss fights switch game type every clash. Arcade games use the minigame artwork. */
const GAMES = {
  cathedral: {
    a: { engine: 'memory', title: 'The Bell Tower', img: 'assets/games/rhythm-of-magic.png', pads: [['☀', 'Dawn bell'], ['☾', 'Vesper bell'], ['♪', 'Choir bell'], ['✦', 'Grace bell']],
      intro: 'The bells above the {zone} have fallen out of tune. Ring them back in the order the choir sings.', win: 'The bells ring true across the Vale. Pilgrims stop to listen.', lose: 'A bell clangs off-key. The choir winces, but keeps singing.' },
    b: { engine: 'pairs', title: 'Stained Glass', img: 'assets/games/memory-master.png', syms: ['☀', '☾', '✦', '♪', '✝', '❀'],
      intro: 'A storm shattered the great window at the {zone}. Match each shard with its twin to piece it back together.', win: 'Light pours through the mended glass in every colour.', lose: 'A few shards stay loose. The glaziers will finish tomorrow.' } },
  dojo: {
    a: { engine: 'timing', title: 'Iaijutsu', action: 'Cut', icon: '⚔',
      intro: 'A straw target swings on its rope at the {zone}. Draw and cut at the perfect moment.', win: 'Clean cuts. The straw falls in neat halves and the sensei nods.', lose: 'Your blade bites the rope, not the straw. Breathe, and go again.' },
    b: { engine: 'whack', title: 'Bamboo Strikes', icon: '🎋',
      intro: 'Bamboo posts spring up around the {zone}. Strike each one before it drops back into the earth.', win: 'Bamboo lies in neat piles around you. Not one escaped.', lose: 'The posts were quicker today. The sensei only smiles.' } },
  glade: {
    a: { engine: 'timing', title: 'The Archery Range', action: 'Loose', icon: '➶', img: 'assets/games/archers-challenge.png',
      intro: 'A target bobs across the {zone}. Loose your arrow as it crosses the mark.', win: 'Every arrow finds the gold. The elves whistle in approval.', lose: 'Arrows thud into the moss. The target bobs on, unbothered.' },
    b: { engine: 'whack', title: 'The Wild Hunt', icon: '🐇',
      intro: 'Swift hares dart between the roots of the {zone}. Tag each one before it vanishes.', win: 'You tag every hare. The elves cheer from the branches.', lose: 'The hares are gone in a flash of white tails.' } },
  hideout: {
    a: { engine: 'timing', title: 'Lockpicking', action: 'Set pin', icon: '🗝', img: 'assets/games/ancient-locks.png',
      intro: 'A Guild strongbox sits in the {zone}. Set each pin as it lines up with the shear line.', win: 'Click, click, click. The lid swings open on a pile of coin.', lose: 'Your pick snaps. You pocket the pieces and slip away.' },
    b: { engine: 'spell', title: 'Safe Combination', img: 'assets/games/treasure-hunt.png',
      intro: 'The safe in the {zone} has a dial combination. Enter it before the guard comes back.', win: 'The safe door swings open without a sound.', lose: 'Footsteps! You leave the safe for another night.' } },
  knight: {
    a: { engine: 'timing', title: 'Shield Drill', action: 'Block', icon: '🛡',
      intro: 'A training knight swings at you in the {zone}. Raise your shield right as the blow lands.', win: 'The blows glance off your shield. The yard cheers.', lose: 'You take a bruise or two. The captain makes a note.' },
    b: { engine: 'spell', title: 'Parry Drill', img: 'assets/games/kings-strategy.png',
      intro: 'The weapons master in the {zone} calls out strikes. Parry each one, in order, before the next lands.', win: 'Parry, parry, riposte. The master lowers his blade, impressed.', lose: 'A wooden sword taps your helmet. Again, tomorrow.' } },
  mage: {
    a: { engine: 'memory', title: 'Rune Ward', img: 'assets/games/spell-memory.png', pads: [['ᚠ', 'Fehu rune'], ['ᚱ', 'Raido rune'], ['ᛟ', 'Othala rune'], ['ᛉ', 'Algiz rune']],
      intro: 'The wards around the {zone} are flickering. Trace the runes in the order they glow.', win: 'The wards flare bright and steady. The tomes sigh in relief.', lose: 'A rune fizzles. The wards hold, barely.' },
    b: { engine: 'spell', title: 'Incantation', img: 'assets/games/rune-blocks.png',
      intro: 'Speak the incantation at the {zone}: every gesture in order, before the spell fades.', win: 'The spell blooms into a shower of stars.', lose: 'The spell fizzles into purple smoke.' } },
  assassin: {
    a: { engine: 'timing', title: 'Shadow Step', action: 'Move', icon: '🗡', img: 'assets/games/dungeon-escape.png',
      intro: 'A guard paces the {zone}. Slip past in the moment he turns away.', win: 'Not one footprint in the snow. The guard never knew.', lose: 'The guard squints into the dark. You freeze, then retreat.' },
    b: { engine: 'whack', title: 'Lantern Snuff', icon: '🏮',
      intro: 'Lanterns flicker on along the {zone}. Snuff each one before anyone sees you.', win: 'Darkness falls over the pass. Perfect.', lose: 'Too many lanterns stay lit. You retreat into the snow.' } },
  dragon: {
    a: { engine: 'timing', title: 'Flame Dodge', action: 'Dodge', icon: '🔥',
      intro: 'A drake in the {zone} draws breath. Dive aside the instant the fire breaks.', win: 'Fire roars past you. Not a hair singed.', lose: 'Your cloak catches fire. You roll it out in the ash.' },
    b: { engine: 'whack', title: 'Ember Rain', icon: '☄',
      intro: 'Embers rain down on the {zone}. Stamp each one out before it catches.', win: 'Not a single ember survives. The ridge is safe.', lose: 'The grass smoulders. You beat it out with your cloak.' } },
  necropolis: {
    a: { engine: 'memory', title: 'The Séance', pads: [['☠', 'Skull'], ['✝', 'Grave'], ['☽', 'Moon'], ['✧', 'Soul']],
      intro: 'Restless spirits gather at the {zone}. Repeat their pattern to lay them to rest.', win: 'The spirits sigh and sink back into the mire, at peace.', lose: 'The spirits wail and scatter. They will return tonight.' },
    b: { engine: 'pairs', title: 'Grave Pairs', img: 'assets/games/potion-master.png', syms: ['☠', '✝', '☽', '✧', '⚰', '🕯'],
      intro: 'Each ghost at the {zone} has lost its twin. Reunite the pairs before the fog rolls back in.', win: 'Twin by twin, the ghosts drift home.', lose: 'The fog swallows the last of them. Some other night.' } }
};
/* Arcade: standalone games built on the minigame artwork. Playable in the Practice hall and as Daily Trials. */
const ARCADE = {
  'memory-master': { engine: 'pairs', title: 'Memory Master', img: 'assets/games/memory-master.png', bg: 'assets/env/space-station.png', place: 'the Star Archive', syms: ['★', '☾', '✦', '♥', '♣', '♦'],
    intro: 'The cards of the Star Archive are face down. Find every pair.', win: 'Every card is matched. The archive glows.', lose: 'The cards shuffle themselves away. Try again.' },
  'mystic-fishing': { engine: 'timing', title: 'Mystic Fishing', action: 'Reel', icon: '🐟', img: 'assets/games/mystic-fishing.png', bg: 'assets/env/enchanted-forest.png', place: 'the Moonlit Lake',
    intro: 'Something glimmers under the Moonlit Lake. Reel in when the fish crosses the glowing ripple.', win: 'A glowing fish flops into your basket!', lose: 'The line goes slack. The fish swims away, laughing.' },
  'crystal-rush': { engine: 'whack', title: 'Crystal Rush', icon: '💎', img: 'assets/games/crystal-rush.png', bg: 'assets/env/cyberpunk-city.png', place: 'the Neon Mines',
    intro: 'Crystals are bursting out of the walls of the Neon Mines. Grab each one before it sinks back in.', win: 'Your pockets are full of crystals!', lose: 'The crystals slip back into the rock.' },
  'treasure-hunt': { engine: 'pairs', title: 'Treasure Hunt', img: 'assets/games/treasure-hunt.png', bg: 'assets/env/dark-dungeon.png', place: 'the Sunken Vault', syms: ['💰', '👑', '💍', '🗝', '🏺', '📜'],
    intro: 'The Sunken Vault hides treasure in pairs. Find each matching set before your torch burns out.', win: 'Gold glitters in every corner. What a haul!', lose: 'Your torch gutters out. The vault keeps its secrets.' },
  'rhythm-of-magic': { engine: 'memory', title: 'Rhythm of Magic', img: 'assets/games/rhythm-of-magic.png', bg: 'assets/env/fantasy-kingdom.png', place: 'the Royal Hall', pads: [['♪', 'Low note'], ['♫', 'Rising note'], ['♩', 'High note'], ['♬', 'Chord']],
    intro: 'The Royal Hall’s enchanted organ plays a melody. Play it back, note for note.', win: 'The hall erupts in applause.', lose: 'A sour note. The court politely coughs.' },
  'potion-master': { engine: 'spell', title: 'Potion Master', img: 'assets/games/potion-master.png', bg: 'assets/env/dark-dungeon.png', place: 'the Witch’s Cellar',
    intro: 'A bubbling cauldron in the Witch’s Cellar. Add the ingredients in exactly the right order before it boils over.', win: 'The potion turns a perfect, glowing green.', lose: 'Poof! The cauldron belches purple smoke.' }
};
const ARCADE_IDS = Object.keys(ARCADE);
/* Scenes for the minigame window of realms without a panorama. */
const REALM_BG = { knight: 'assets/env/fantasy-kingdom.png', mage: 'assets/env/space-station.png', necropolis: 'assets/env/dark-dungeon.png' };
const ENGINE_NAME = { timing: 'Timing', memory: 'Memory', whack: 'Reflex', pairs: 'Pairs', spell: 'Combo' };
const ENGINE_HOW = {
  timing: d => `Press <b>${esc(d.action)}</b> (or Space) while the marker is inside the glowing zone.`,
  memory: () => 'Watch the symbols light up, then click them in the same order.',
  whack: d => `Targets (${esc(d.icon)}) pop up on the grid. Click each one before it disappears.`,
  pairs: () => 'All cards flash face up for a moment. Then flip two at a time to find every pair, without too many mistakes.',
  spell: () => 'Enter the arrow combo shown, in order, with the arrow keys or the buttons, before the timer runs out.'
};
function gameDef(ref) {
  const [kind, id, slot] = ref.split(':');
  return kind === 'arcade' ? ARCADE[id] : GAMES[id] && GAMES[id][slot];
}
function gameIcon(def, cls) {
  return def && def.img ? `<img class="gicon ${cls || ''}" src="${def.img}" alt="">` : `<span class="gicon emoji ${cls || ''}">${esc(def && def.icon || ({ memory: '✦', pairs: '🂠', spell: '➹' })[def && def.engine] || '✦')}</span>`;
}

const GAME_XP = { zone: 5 };   // per round won (3 rounds)
/* The boss at the end of every biome. Beat it by landing 3 hits before you lose 3 hearts.
   Each clash uses a different game type. */
const BOSSES = {
  cathedral: { foe: 'The Fallen Star', img: 'assets/bosses/fallen-star.png', icon: '👼',
    intro: 'Above the {zone}, a star falls from the sky and opens burning wings. The Fallen Star was once the Vale’s guardian. Now she wants its light for herself.',
    win: 'Her flames gutter out and her halo glows gold again. She bows, and rises back into the sky.', lose: 'She laughs and soars away into the dusk. She will be back.' },
  dojo: { foe: 'The Void King', img: 'assets/bosses/void-king.png', icon: '👑',
    intro: 'A crown of black fire appears over the {zone}. The Void King has come to claim the dojo’s greatest student: you.',
    win: 'Your final cut splits the void. The King fades with a respectful nod.', lose: 'The King sheathes his blade. "Not yet," he whispers, and vanishes.' },
  glade: { foe: 'The Ancient Root', img: 'assets/bosses/ancient-root.png', icon: '🌳',
    intro: 'The ground of the {zone} cracks open. The Ancient Root, oldest thing in the forest, has woken angry.',
    win: 'The Root sinks back into the earth, calm at last. Flowers bloom where it stood.', lose: 'Roots coil around the shrine. The forest grows a little darker.' },
  hideout: { foe: 'Neon Overlord', img: 'assets/bosses/neon-overlord.png', icon: '🤖',
    intro: 'At the {zone}, a machine of neon light rises from the water. The Neon Overlord wants the Guild’s whole treasury.',
    win: 'The Overlord sparks, flickers and falls dark. The Guild drinks to your name.', lose: 'The Overlord hums off into the dark tunnels, its eyes still glowing.' },
  knight: { foe: 'The Clockwork Titan', img: 'assets/bosses/clockwork-titan.png', icon: '⚙',
    intro: 'Gears grind in the {zone}. The Clockwork Titan, built to guard the Bastion, has turned against it.',
    win: 'With a final clank, the Titan’s clock stops. The Bastion is safe.', lose: 'The Titan winds itself back up and stomps away.' },
  mage: { foe: 'Crystal Devourer', img: 'assets/bosses/crystal-devourer.png', icon: '💜',
    intro: 'Crystals crunch at the {zone}. The Crystal Devourer is eating the Sanctum’s magic, one shard at a time.',
    win: 'The Devourer shatters into a thousand harmless sparkles.', lose: 'The Devourer burrows back into the rock, still hungry.' },
  assassin: { foe: 'Frostfang', img: 'assets/bosses/frostfang.png', icon: '❄',
    intro: 'Ice spreads across the {zone}. Frostfang, the dragon of the peaks, guards the monastery’s final secret.',
    win: 'Frostfang folds its wings and lets you pass in silence.', lose: 'A blizzard roars. When it clears, Frostfang is gone.' },
  dragon: { foe: 'The Endbringer', img: 'assets/bosses/endbringer.png', icon: '🐉',
    intro: 'The sky over the {zone} turns red. The Endbringer, oldest of all dragons, has come to end you.',
    win: 'The Endbringer crashes down into the lava and does not rise.', lose: 'The Endbringer roars and climbs back into the clouds.' },
  necropolis: { foe: 'The Forgotten King', img: 'assets/bosses/forgotten-king.png', icon: '💀',
    intro: 'Chains rattle in the {zone}. The Forgotten King rises from his tomb, demanding to be remembered.',
    win: 'The King’s chains fall away. At last, he can rest.', lose: 'The King sinks back into the mire, his chains still rattling.' }
};
const BOSS_HP = 3, HERO_HEARTS = 3;
const bossXp = g => g.won ? 40 + 10 * g.hearts : 10 * (BOSS_HP - g.hp);

/* ---------- loot ----------
   Boss victories always drop an item. Perfect (3-star) encounters and trials have a chance to. */
const ITEMS = [
  ['Starsteel Sword', 'rare'], ['Twilight Staff', 'rare'], ['Rose Wand', 'common'], ['Ring of Vows', 'epic'], ['Sunlit Sceptre', 'epic'], ['Shadow Familiar', 'legendary'],
  ['Nightguard Plate', 'rare'], ['Arcanist Robe', 'rare'], ['Rosequartz Mail', 'epic'], ['Frostweave Armour', 'epic'], ['Moonward Buckler', 'common'], ['Pouch of Gold', 'common'],
  ['Amethyst Shard', 'common'], ['Sky Crystal', 'common'], ['Sapphire Egg', 'rare'], ['Ocean Pearl', 'rare'], ['Ember Amulet', 'epic'], ['Mana Potion', 'common'],
  ['Treasure Chest', 'rare'], ['Violet Aegis', 'epic'], ['Crest of Dawn', 'legendary'], ['Elixir of Luck', 'rare'], ['Gold Key', 'common'], ['Old Key', 'common']
].map(([name, rarity], i) => ({ id: i + 1, name, rarity, img: `assets/items/item-${i + 1}.png` }));
const RARITY_WEIGHT = { common: 50, rare: 30, epic: 15, legendary: 5 };
function rollLoot(better) {
  const owned = state.items || {};
  const pool = ITEMS.map(it => ({ it, w: RARITY_WEIGHT[it.rarity] * (owned[it.id] ? 0.4 : 1) * (better && it.rarity !== 'common' ? 2 : 1) }));
  let r = Math.random() * pool.reduce((n, p) => n + p.w, 0);
  for (const p of pool) { r -= p.w; if (r <= 0) return p.it; }
  return pool[0].it;
}
function grantLoot(item) {
  state.items = state.items || {};
  state.items[item.id] = (state.items[item.id] || 0) + 1;
}

function reachedZoneOf(d) {
  const r = REALMS[d.realm], total = d.quests.length, done = d.quests.filter(q => q.done).length;
  const first = r.zones[0][1], last = r.zones[r.zones.length - 1][1];
  const x = first + (last - first) * (total ? done / total : 0);
  return r.zones.reduce((b, z, i) => z[1] <= x + 0.001 ? i : b, 0);
}
/* Encounters for today: one per zone between start and end (alternating game a/b),
   plus the boss fight at the end of the biome, which opens once every quest is done. */
function encounters(d) {
  const r = REALMS[d.realm], zones = r.zones.length, reached = reachedZoneOf(d);
  const games = d.games || {}, out = [];
  const allDone = d.quests.length > 0 && d.quests.every(q => q.done);
  for (let i = 1; i < zones - 1; i++) {
    const slot = i % 2 ? 'a' : 'b';
    out.push({ key: 'z' + i, kind: 'zone', zone: i, ref: `realm:${d.realm}:${slot}`, name: r.zones[i][0], open: reached >= i, score: games['z' + i] });
  }
  out.push({ key: 'boss', kind: 'boss', zone: zones - 1, name: r.zones[zones - 1][0], open: allDone, score: games.boss });
  return out;
}
function encTitle(d, e) { return e.kind === 'boss' ? BOSSES[d.realm].foe : gameDef(e.ref).title; }
function encountersPanel(d) {
  const list = encounters(d);
  const rows = list.map(e => {
    const def = e.kind === 'boss' ? null : gameDef(e.ref);
    const stars = e.score != null ? '★'.repeat(e.score) + '☆'.repeat(3 - e.score) : '';
    const btn = e.score != null ? `<span class="stars" aria-label="${e.score} of 3">${stars}</span>`
      : e.open ? `<button class="btn small ${e.kind === 'boss' ? 'gold' : ''}" data-act="game" data-v="${e.key}">Play</button>`
      : `<span class="hint">${e.kind === 'boss' ? 'Finish every quest' : 'Reach ' + esc(e.name)}</span>`;
    const art = e.kind === 'boss' ? `<img class="gicon" src="${BOSSES[d.realm].img}" alt="">` : gameIcon(def);
    return `<li class="enc${e.open && e.score == null ? ' ready' : ''}${e.kind === 'boss' ? ' bossenc' : ''}">${art}<div><b>${esc(encTitle(d, e))}</b><small>${e.kind === 'boss' ? 'Boss fight' : ENGINE_NAME[def.engine] + ' game'} · ${esc(e.name)}</small></div>${btn}</li>`;
  }).join('');
  return `<section class="panel"><h3>Encounters</h3><p class="hint">Minigames along today's path. The boss of ${esc(REALMS[d.realm].name)} waits at the end.</p><ul class="encs">${rows}</ul></section>`;
}

/* ---------- daily suggestions ----------
   Real-life tasks themed to each path, plus a general pool.
   A fresh set is picked each day (seeded by the date), and "More ideas" shuffles. */
const SUGGEST = {
  paladin: ['Call or message someone you love', 'Keep one promise you made this week', 'Help a friend or coworker with something', 'Write a thank-you note', 'Volunteer 30 minutes or donate to a cause', 'Reply to messages you have been putting off', 'Check in on a family member', 'Do one kind thing for a stranger'],
  samurai: ['Practise a skill for 20 minutes', 'Meditate for 10 minutes', 'Stretch or do yoga for 15 minutes', 'Tidy your desk before you start', 'Do 50 push-ups through the day', 'Make your bed and plan the day', 'Practise an instrument for 15 minutes', 'Journal three lines before bed'],
  ranger: ['Walk outside for 20 minutes', 'Drink 8 glasses of water', 'Eat a fruit or vegetable with every meal', 'Get 10 minutes of morning sunlight', 'Cook a healthy meal at home', 'Go to bed by 11 pm', 'Take the stairs instead of the lift', 'Water your plants or spend time in a park'],
  rogue: ['Clear 10 emails from your inbox', 'Do five 2-minute tasks back to back', 'Pay a bill or file a receipt', 'Unsubscribe from 5 mailing lists', 'Run one errand you keep skipping', 'Delete 50 old photos or files', 'Sort one drawer or shelf', 'Cancel a subscription you do not use'],
  knight: ['Work on your biggest project for 1 hour', 'Do a 25-minute focus session with no phone', 'Finish one task you started yesterday', 'Exercise for 30 minutes', 'Fix something broken at home', 'Prepare tomorrow’s to-do list', 'Push through one task you have been dreading', 'Review your weekly goals'],
  mage: ['Read 20 pages of a book', 'Learn something new for 15 minutes', 'Write 300 words', 'Practise a language for 15 minutes', 'Watch one lecture or tutorial and take notes', 'Brainstorm 10 ideas for a project', 'Solve a puzzle or a coding problem', 'Summarise what you learned today'],
  assassin: ['Do your hardest task before noon', 'Wake up 30 minutes earlier', 'Turn off notifications for 2 hours', 'Finish your top priority before checking email', 'Plan tomorrow in 5 minutes tonight', 'Work 45 minutes in silence', 'Say no to one thing that wastes your time'],
  dragonslayer: ['Start the task you fear most', 'Make the phone call you are avoiding', 'Ask for feedback on your work', 'Try a workout that is harder than usual', 'Send the message you are nervous about', 'Take one step toward a big goal', 'Speak up once in a meeting'],
  necromancer: ['Finish one task left over from last week', 'Reopen an abandoned project for 30 minutes', 'Clear one item off your “someday” list', 'Return something you borrowed', 'Fix one old bug or chore', 'Answer an old email you skipped', 'Finish a book you put down']
};
const SUGGEST_GENERAL = ['Drink a glass of water first thing', 'Go for a 10-minute walk', 'Tidy one room for 10 minutes', 'Plan tomorrow tonight', 'Read for 15 minutes', 'Stretch for 5 minutes', 'Send one message to a friend', 'Put your phone away for an hour', 'Do the dishes', 'Prepare a healthy lunch', 'Spend 10 minutes on a hobby', 'Go to bed 30 minutes earlier'];

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed) { let a = seed; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffled(list, seed) { const r = seeded(seed), a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function suggestions() {
  const seed = hashStr(today() + '|' + (state.cls || '') + '|' + ui.sugShuffle);
  const own = state.cls ? shuffled(SUGGEST[state.cls], seed).slice(0, 4) : [];
  const gen = shuffled(SUGGEST_GENERAL, seed + 7).slice(0, state.cls ? 2 : 6);
  const have = ui.draft.split('\n').map(s => s.trim().toLowerCase())
    .concat(state.day ? state.day.quests.map(q => q.task.toLowerCase()) : []);
  return own.concat(gen).filter(t => !have.includes(t.toLowerCase()) && !state.rituals.includes(t));
}
function addSuggestion(t) {
  const lines = ui.draft.split('\n').map(s => s.trim()).filter(Boolean);
  if (lines.length >= 12 || lines.includes(t)) return;
  ui.draft = lines.concat(t).join('\n');
  render(); const ta = $('#tasks'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}

/* ---------- daily trial ----------
   One bonus minigame per day, picked by the date from every unlocked realm game and the arcade. */
const TRIAL_XP = 10;   // per round won
function trialRef() {
  const pool = [];
  PLAYABLE_ORDER.filter(isUnlocked).forEach(id => { pool.push(`realm:${id}:a`, `realm:${id}:b`); });
  ARCADE_IDS.forEach(id => pool.push('arcade:' + id));
  return pool[hashStr('trial|' + today()) % pool.length];
}
function refPlace(ref) {
  const [kind, id] = ref.split(':');
  return kind === 'arcade' ? ARCADE[id].place.replace(/^the /, 'The ') : REALMS[id].name;
}
const trialDone = () => state.trial && state.trial.date === today();
function trialPanel() {
  const ref = trialRef(), def = gameDef(ref);
  const body = trialDone()
    ? `<p class="hint">Completed today: <span class="stars">${'★'.repeat(state.trial.score)}${'☆'.repeat(3 - state.trial.score)}</span> · +${state.trial.score * TRIAL_XP} XP. A new trial appears tomorrow.</p>`
    : `<div class="trialrow">${gameIcon(def)}<div><b>${esc(def.title)}</b><span class="hint">${ENGINE_NAME[def.engine]} game · ${esc(refPlace(ref))}</span></div></div>
       <p class="hint">Win up to +${3 * TRIAL_XP} XP. Play it any time today.</p>
       <div class="row" style="margin-top:8px"><button class="btn gold small" data-act="trial">Play today's trial</button></div>`;
  return `<section class="panel trialpanel"><h3>⚔ Daily Trial</h3>${body}</section>`;
}

/* ---------- the game window ---------- */
let game = null;
function newGame(o) {
  return Object.assign({ round: 0, score: 0, phase: 'intro', results: [], hp: BOSS_HP, hearts: HERO_HEARTS, won: false, loot: null }, o);
}
function refGame(ref, extra) {
  const [kind, id] = ref.split(':'), def = gameDef(ref);
  const realm = kind === 'realm' ? id : null;
  return newGame(Object.assign({ kind: 'zone', ref, realm, def, defs: [def], engine: def.engine,
    story: def, zoneName: realm ? REALMS[realm].zones[1][0] : ARCADE[id].place, bg: kind === 'arcade' ? ARCADE[id].bg : null }, extra));
}
function openTrial() {
  if (trialDone() || game) return;
  game = refGame(trialRef(), { key: 'trial', trial: true });
  drawGame();
}
function openPractice(ref) {
  if (game) return;
  const [kind, id] = ref.split(':');
  if (kind === 'realm' && !isUnlocked(id)) return;
  game = refGame(ref, { key: 'practice', practice: true });
  drawGame();
}
function openGame(key) {
  const d = state.day; if (!d || game || document.getElementById("lvlup")) return;
  const e = encounters(d).find(x => x.key === key); if (!e || !e.open || e.score != null) return;
  if (e.kind === 'boss') {
    const G = GAMES[d.realm];
    game = newGame({ key, kind: 'boss', realm: d.realm, defs: [G.a, G.b], def: G.a, engine: G.a.engine, story: BOSSES[d.realm], zoneName: e.name });
  } else {
    game = refGame(e.ref, { key });
    game.zoneName = e.name;
  }
  drawGame();
}
function closeGame() {
  stopAll(); game = null;
  const o = document.getElementById('game'); if (o) o.remove();
  document.removeEventListener('keydown', gameKeys);
  render();
}
function gameShell(inner) {
  let o = document.getElementById('game');
  if (!o) { o = document.createElement('div'); o.id = 'game'; o.className = 'gameov'; document.body.appendChild(o); document.addEventListener('keydown', gameKeys); }
  const r = game.realm ? REALMS[game.realm] : null;
  const isBoss = game.kind === 'boss', B = isBoss ? BOSSES[game.realm] : null;
  const roundsDots = [0, 1, 2].map(i => `<i class="${game.results[i] === true ? 'win' : game.results[i] === false ? 'loss' : i === game.round && game.phase === 'play' ? 'cur' : ''}"></i>`).join('');
  const status = isBoss
    ? `<div class="bossbars"><div class="hpwrap"><span class="foe">${esc(B.icon)} Boss health</span><div class="hpbar" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="${BOSS_HP}" aria-valuenow="${game.hp}"><i style="width:${game.hp / BOSS_HP * 100}%"></i></div></div>
        <div class="hearts" aria-label="${game.hearts} hearts left">${'❤'.repeat(game.hearts)}<span class="lost">${'❤'.repeat(HERO_HEARTS - game.hearts)}</span></div></div>`
    : `<div class="rounds">${roundsDots}</div>`;
  let bg;
  if (game.bg) bg = `background-image:url(${game.bg});background-size:cover;background-position:center`;
  else if (r.pano) bg = `background-image:url(${r.pano});background-size:cover;background-position:${isBoss ? '100% 50%' : 'center'}`;
  else if (REALM_BG[game.realm]) bg = `background-image:url(${REALM_BG[game.realm]});background-size:cover;background-position:center`;
  else bg = zoomStyle(game.realm, 620 / 150) + ';background-image:url(assets/world-map.png)';
  const where = isBoss ? 'Boss fight · end of ' + r.name : game.trial ? 'Daily Trial · ' + refPlace(game.ref) : game.practice ? 'Practice · ' + refPlace(game.ref) : 'Encounter · ' + game.zoneName;
  const sub = game.phase === 'play' ? ' · ' + ENGINE_NAME[game.engine] + ' game' : '';
  o.innerHTML = `<div class="gamebox${isBoss ? ' bossbox' : ''}" role="dialog" aria-modal="true" aria-label="${esc(isBoss ? B.foe : game.story.title)}">
    <div class="gamehead" style="${bg}">
      ${isBoss ? `${heroBattle()}<img class="bossart${game.hitFx ? " hit" : ""}" src="${B.img}" alt="${esc(B.foe)}">` : game.def ? `<span class="headicon">${gameIcon(game.def)}</span>` : ''}
      <div class="gameheadin"><small>${esc(where + sub)}</small><h2>${esc(isBoss ? B.foe : game.story.title)}</h2>${status}</div>
      <button class="gx" data-g="close" aria-label="Close">×</button></div>
    <div class="gamebody">${inner}</div></div>`;
  game.hitFx = false;
  o.onclick = ev => { const b = ev.target.closest('[data-g]'); if (b && !b.disabled) gameAction(b.dataset.g, b.dataset.v); };
}
/* Your hero in a boss fight: idle pose, switching to the attack pose + skill effect when a clash is won. */
function heroBattle() {
  if (!state.cls) return '';
  const art = HERO_ART(state.cls);
  if (game.heroFx === 'attack') return `<span class="herobattle attacking"><img class="hb-hero" src="${art.attack}" alt=""><img class="hb-skill" src="${art.skill}" alt=""></span>`;
  return `<span class="herobattle${game.heroFx === 'hurt' ? ' hurt' : ''}">${spriteSvg(state.cls, state.look, 'hb-hero')}${petImg(state.look, 'hb-pet')}</span>`;
}
const roundLabel = () => game.kind === 'boss' ? 'Clash ' + (game.round + 1) : 'Round ' + (game.round + 1) + ' of 3';
function drawGame() {
  if (!game) return;
  const s = game.story, intro = s.intro.replace('{zone}', game.zoneName);
  const boss = game.kind === 'boss', B = boss ? BOSSES[game.realm] : null;
  if (game.phase === 'intro') {
    const how = boss
      ? `Each clash is a different kind of challenge: ${game.defs.map(d => ENGINE_NAME[d.engine]).join(' and ')}. Win a clash to strike ${esc(B.foe)}; lose one and you lose a heart. Land ${BOSS_HP} hits before you lose ${HERO_HEARTS} hearts.`
      : ENGINE_HOW[game.engine](game.def) + ' Three rounds; each one is harder than the last.';
    const reward = boss ? `Reward: +40 XP and a treasure for victory, +10 XP for each heart you keep. Even in defeat, each hit earns 10 XP.`
      : game.practice ? 'Practice: no XP, play as often as you like.' : `Reward: +${game.trial ? TRIAL_XP : GAME_XP.zone} XP for each round you win. A perfect score may find treasure.`;
    gameShell(`<p class="gstory">${esc(intro)}</p>${boss ? `<p class="foeline">${esc(B.icon)} <b>${esc(B.foe)}</b> blocks the way.</p>` : ''}
      <p class="hint">${how}</p><p class="hint">${reward}</p>
      <div class="row" style="margin-top:14px"><button class="btn gold" data-g="begin">${boss ? 'Fight!' : 'Begin'}</button><button class="btn ghost" data-g="close">Not now</button></div>`);
  } else if (game.phase === 'end') {
    const win = boss ? game.won : game.score >= 2;
    const xp = boss ? bossXp(game) : game.practice ? 0 : game.score * (game.trial ? TRIAL_XP : GAME_XP.zone);
    const detail = boss ? (game.won ? `Victory with ${game.hearts} heart${game.hearts === 1 ? '' : 's'} left` : `Defeated after ${BOSS_HP - game.hp} hit${BOSS_HP - game.hp === 1 ? '' : 's'}`) : `${game.score} of 3 rounds won`;
    const loot = game.loot ? `<div class="lootdrop rar-${game.loot.rarity}"><img src="${game.loot.img}" alt=""><div><small>Treasure found · ${game.loot.rarity}</small><b>${esc(game.loot.name)}</b></div></div>` : '';
    gameShell(`<p class="gresult">${boss ? (game.won ? '🏆' : '⚔') : ''} ${'★'.repeat(game.score)}${'☆'.repeat(3 - game.score)}</p>
      <p class="gstory">${esc(win ? s.win : s.lose)}</p>${loot}
      <p class="hint">${detail}${game.practice ? '' : ' · +' + xp + ' XP'}</p>
      <div class="row" style="margin-top:14px">${game.practice ? '<button class="btn" data-g="again">Play again</button>' : ''}<button class="btn gold" data-g="close">${boss ? 'Return to the journey' : 'Continue'}</button></div>`);
  } else ({ timing: drawTiming, memory: drawMemory, whack: drawWhack, pairs: drawPairs, spell: drawSpell })[game.engine]();
}
function gameAction(a, v) {
  if (!game) return;
  if (a === 'close') { if (game.phase === 'play') finishGame(); else closeGame(); return; }
  if (a === 'again') { const ref = game.ref; stopAll(); game = null; openPractice(ref); return; }
  if (a === 'begin') { game.phase = 'play'; game.round = 0; startRound(); return; }
  if (game.phase !== 'play') return;
  if (a === 'strike') strike();
  if (a === 'pad') padPress(+v);
  if (a === 'whack') whackHit(+v);
  if (a === 'card') flipCard(+v);
  if (a === 'arrow') spellKey(v);
}
function gameKeys(e) {
  if (!game) return;
  if (e.key === 'Escape') { gameAction('close'); return; }
  if (game.phase !== 'play') return;
  if ((e.key === ' ' || e.key === 'Enter') && game.engine === 'timing') { e.preventDefault(); strike(); }
  const arrows = { ArrowLeft: 'L', ArrowUp: 'U', ArrowRight: 'R', ArrowDown: 'D' };
  if (arrows[e.key] && game.engine === 'spell') { e.preventDefault(); spellKey(arrows[e.key]); }
}
function startRound() {
  stopAll();
  game.heroFx = null;
  if (game.kind === 'boss') { game.def = game.defs[game.round % game.defs.length]; game.engine = game.def.engine; }
  ({ timing: startTiming, memory: startMemory, whack: startWhack, pairs: startPairs, spell: startSpell })[game.engine]();
}
function roundDone(win) {
  stopAll();
  game.results[game.round] = win;
  game.round++;
  let over;
  if (game.kind === 'boss') {
    if (win) { game.hp--; game.heroFx = 'attack'; } else { game.hearts--; game.heroFx = 'hurt'; }
    // Show the clash result in the header right away: hero attacks (boss flashes) or the hero takes a hit.
    const hb = document.querySelector('#game .herobattle'), ba = document.querySelector('#game .bossart');
    if (hb) hb.outerHTML = heroBattle();
    if (ba && win) { ba.classList.remove('hit'); void ba.offsetWidth; ba.classList.add('hit'); }
    const hp = document.querySelector('#game .hpbar i'); if (hp) hp.style.width = (Math.max(0, game.hp) / BOSS_HP * 100) + '%';
    const hearts = document.querySelector('#game .hearts'); if (hearts) hearts.innerHTML = '❤'.repeat(Math.max(0, game.hearts)) + `<span class="lost">${'❤'.repeat(HERO_HEARTS - Math.max(0, game.hearts))}</span>`;
    game.won = game.hp <= 0;
    over = game.hp <= 0 || game.hearts <= 0;
    // Stars: 3 = flawless win, 2 = win, 1 = lost but landed a hit, 0 = no hits.
    game.score = game.won ? (game.hearts === HERO_HEARTS ? 3 : 2) : (game.hp < BOSS_HP ? 1 : 0);
  } else {
    if (win) game.score++;
    over = game.round >= 3;
  }
  const g = game;
  later(() => { if (game !== g) return; if (over) finishGame(); else startRound(); }, 950);
}
const tier = () => Math.min(game.round, 2);   // difficulty step for this round (0..2)
const hard = () => game.kind === 'boss';
function finishGame() {
  stopAll();
  if (!game) return;
  if (game.practice) { game.phase = 'end'; drawGame(); return; }
  const before = lvl(state.xp);
  if (game.trial) {
    if (!trialDone()) {
      state.trial = { date: today(), score: game.score };
      state.xp += game.score * TRIAL_XP;
      if (game.score === 3 && Math.random() < 0.5) { game.loot = rollLoot(false); grantLoot(game.loot); }
      save();
    }
  } else {
    const d = state.day; if (!d) return closeGame();
    d.games = d.games || {};
    if (d.games[game.key] == null) {
      const xp = game.kind === 'boss' ? bossXp(game) : game.score * GAME_XP.zone;
      d.games[game.key] = game.score;
      d.bonusXp = (d.bonusXp || 0) + xp; state.xp += xp;
      if ((game.kind === 'boss' && game.won) || (game.kind !== 'boss' && game.score === 3 && Math.random() < 0.35)) {
        game.loot = rollLoot(game.kind === 'boss' && game.hearts === HERO_HEARTS); grantLoot(game.loot);
      }
      save();
    }
  }
  if (game.score === 3 || game.loot) confetti();
  game.phase = 'end'; drawGame();
}

/* timers shared by all engines, so closing the window always stops everything */
let raf = 0, timers = [];
function later(fn, ms) { const t = setTimeout(() => { timers = timers.filter(x => x !== t); fn(); }, ms); timers.push(t); return t; }
function stopAll() { if (raf) cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout); timers = []; }

/* timing engine */
function startTiming() {
  const width = (hard() ? [16, 11, 8] : [22, 16, 11])[tier()];
  const speed = (hard() ? [70, 90, 110] : [55, 70, 85])[tier()];   // % of track per second
  game.t = { width, speed, zoneLeft: 15 + Math.random() * (70 - width), pos: 0, dir: 1, last: 0, locked: false };
  drawTiming();
  const tick = ts => {
    if (!game || game.phase !== 'play' || !game.t) return;
    const t = game.t;
    if (!t.last) t.last = ts;
    const dt = (ts - t.last) / 1000; t.last = ts;
    if (!t.locked) {
      t.pos += t.dir * t.speed * dt;
      if (t.pos >= 100) { t.pos = 100; t.dir = -1; } if (t.pos <= 0) { t.pos = 0; t.dir = 1; }
      const m = document.getElementById('gmark'); if (m) m.style.left = t.pos + '%';
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
function drawTiming(msg) {
  const t = game.t;
  gameShell(`<p class="hint">${roundLabel()}</p>
    <div class="gtrack"><div class="gzone" style="left:${t.zoneLeft}%;width:${t.width}%"></div><div class="gmark" id="gmark" style="left:${t.pos}%">${esc(game.def.icon)}</div></div>
    <p class="gmsg">${msg || '&nbsp;'}</p>
    <div class="row" style="justify-content:center"><button class="btn gold gbig" data-g="strike" ${t.locked ? 'disabled' : ''}>${esc(game.def.action)} <small>(Space)</small></button></div>`);
}
function strike() {
  const t = game && game.t; if (!t || t.locked || game.engine !== 'timing') return;
  t.locked = true;
  const hit = t.pos >= t.zoneLeft && t.pos <= t.zoneLeft + t.width;
  drawTiming(hit ? '<span class="good">Hit!</span>' : '<span class="bad">Missed!</span>');
  roundDone(hit);
}

/* memory engine */
function startMemory() {
  const len = (hard() ? [4, 5, 6] : [3, 4, 5])[tier()];
  const m = game.m = { seq: Array.from({ length: len }, () => Math.floor(Math.random() * 4)), input: [], showing: true, lit: -1 };
  drawMemory('Watch…');
  let i = 0;
  const step = () => {
    if (!game || game.m !== m) return;
    if (i >= m.seq.length) { m.showing = false; m.lit = -1; drawMemory('Your turn — repeat the order.'); return; }
    m.lit = m.seq[i]; drawMemory('Watch…');
    later(() => { if (game.m !== m) return; m.lit = -1; drawMemory('Watch…'); i++; later(step, 220); }, 520);
  };
  later(step, 600);
}
function drawMemory(msg) {
  const m = game.m;
  const pads = game.def.pads.map((p, i) => `<button class="gpad${m.lit === i ? ' lit' : ''}" data-g="pad" data-v="${i}" ${m.showing ? 'disabled' : ''} aria-label="${esc(p[1])}">${esc(p[0])}</button>`).join('');
  gameShell(`<p class="hint">${roundLabel()} · ${m.seq.length} steps · ${m.input.length}/${m.seq.length} entered</p>
    <div class="gpads">${pads}</div><p class="gmsg">${msg || '&nbsp;'}</p>`);
}
function padPress(i) {
  const m = game.m; if (!m || m.showing || game.engine !== 'memory') return;
  m.input.push(i);
  const k = m.input.length - 1;
  if (m.input[k] !== m.seq[k]) { m.showing = true; drawMemory('<span class="bad">Wrong symbol!</span>'); roundDone(false); return; }
  if (m.input.length === m.seq.length) { m.showing = true; drawMemory('<span class="good">Perfect!</span>'); roundDone(true); return; }
  m.lit = i; drawMemory('Your turn — repeat the order.');
  later(() => { if (game && game.m === m && !m.showing) { m.lit = -1; drawMemory('Your turn — repeat the order.'); } }, 180);
}

/* whack engine: targets pop up on a 3×3 grid */
function startWhack() {
  const count = hard() ? 7 : 6;
  const need = (hard() ? [5, 5, 6] : [4, 4, 5])[tier()];
  const life = (hard() ? [850, 720, 600] : [1000, 850, 720])[tier()];
  const w = game.w = { count, need, life, shown: 0, hits: 0, cell: -1, flash: -1, over: false };
  drawWhack('Get ready…');
  const spawn = () => {
    if (game.w !== w || w.over) return;
    if (w.shown >= w.count) { w.over = true; w.cell = -1; const ok = w.hits >= w.need; drawWhack(ok ? '<span class="good">Great reflexes!</span>' : '<span class="bad">Too slow!</span>'); roundDone(ok); return; }
    let c; do { c = Math.floor(Math.random() * 9); } while (c === w.cell);
    w.cell = c; w.shown++; drawWhack();
    w.timer = later(() => { if (game.w !== w || w.over) return; w.cell = -1; drawWhack(); later(spawn, 180); }, w.life);
  };
  w.spawn = spawn;
  later(spawn, 700);
}
function drawWhack(msg) {
  const w = game.w;
  const cells = Array.from({ length: 9 }, (_, i) => `<button class="wcell${w.cell === i ? ' up' : ''}${w.flash === i ? ' hitfx' : ''}" data-g="whack" data-v="${i}" aria-label="${w.cell === i ? 'Target! Hit it' : 'Empty'}">${w.cell === i ? esc(game.def.icon) : ''}</button>`).join('');
  gameShell(`<p class="hint">${roundLabel()} · Hit ${w.need} of ${w.count} · <b class="${w.hits >= w.need ? 'good' : ''}">${w.hits} hit${w.hits === 1 ? '' : 's'}</b></p>
    <div class="wgrid">${cells}</div><p class="gmsg">${msg || '&nbsp;'}</p>`);
  w.flash = -1;
}
function whackHit(i) {
  const w = game.w; if (!w || w.over || game.engine !== 'whack' || i !== w.cell) return;
  clearTimeout(w.timer); timers = timers.filter(x => x !== w.timer);
  w.hits++; w.cell = -1; w.flash = i; drawWhack();
  later(w.spawn, 220);
}

/* pairs engine: find matching cards */
function startPairs() {
  const n = (hard() ? [4, 5, 6] : [3, 4, 5])[tier()];
  const allowed = (hard() ? [2, 3, 3] : [3, 3, 4])[tier()];
  const syms = (game.def.syms || ['★', '☾', '✦', '♥', '♣', '♦']).slice(0, n);
  const cards = shuffled(syms.concat(syms), Math.floor(Math.random() * 1e9)).map(s => ({ s, open: true, done: false }));
  const p = game.p = { cards, first: -1, lock: true, mistakes: 0, allowed, over: false };
  drawPairs('Memorise the cards!');
  later(() => { if (game.p !== p) return; p.cards.forEach(c => { c.open = false; }); p.lock = false; drawPairs('Find the pairs.'); }, 1200 + n * 150);
}
function drawPairs(msg) {
  const p = game.p;
  const cols = p.cards.length <= 8 ? 4 : p.cards.length <= 10 ? 5 : 6;
  const cards = p.cards.map((c, i) => `<button class="pcard${c.open || c.done ? ' open' : ''}${c.done ? ' done' : ''}" data-g="card" data-v="${i}" ${c.done || p.lock ? 'disabled' : ''} aria-label="${c.open || c.done ? 'Card ' + esc(c.s) : 'Hidden card'}">${c.open || c.done ? esc(c.s) : '✦'}</button>`).join('');
  gameShell(`<p class="hint">${roundLabel()} · Mistakes ${p.mistakes} of ${p.allowed} allowed</p>
    <div class="pgrid" style="grid-template-columns:repeat(${cols},1fr)">${cards}</div><p class="gmsg">${msg || '&nbsp;'}</p>`);
}
function flipCard(i) {
  const p = game.p; if (!p || p.lock || p.over || game.engine !== 'pairs') return;
  const c = p.cards[i]; if (c.open || c.done) return;
  c.open = true;
  if (p.first < 0) { p.first = i; drawPairs(); return; }
  const a = p.cards[p.first]; p.first = -1;
  if (a.s === c.s) {
    a.done = c.done = true;
    if (p.cards.every(x => x.done)) { p.over = true; drawPairs('<span class="good">All pairs found!</span>'); roundDone(true); return; }
    drawPairs('<span class="good">Match!</span>'); return;
  }
  p.mistakes++; p.lock = true;
  if (p.mistakes > p.allowed) { p.over = true; drawPairs('<span class="bad">Too many mistakes!</span>'); roundDone(false); return; }
  drawPairs('<span class="bad">No match.</span>');
  later(() => { if (game.p !== p) return; a.open = false; c.open = false; p.lock = false; drawPairs(); }, 650);
}

/* spell engine: arrow combo against the clock */
const ARROW = { L: '←', U: '↑', R: '→', D: '↓' };
function startSpell() {
  const len = (hard() ? [5, 6, 7] : [4, 5, 6])[tier()];
  const secs = (hard() ? [5, 5.5, 6] : [6, 6.5, 7])[tier()];
  const keys = 'LURD';
  const s = game.s = { seq: Array.from({ length: len }, () => keys[Math.floor(Math.random() * 4)]), pos: 0, secs, start: Date.now(), over: false, bad: false };
  drawSpell();
  later(() => { if (game.s !== s || s.over) return; s.over = true; drawSpell('<span class="bad">Out of time!</span>'); roundDone(false); }, secs * 1000);
}
function drawSpell(msg) {
  const s = game.s, elapsed = (Date.now() - s.start) / 1000;
  const seq = s.seq.map((k, i) => `<span class="sk${i < s.pos ? ' ok' : ''}${i === s.pos && !s.over ? ' cur' : ''}${s.bad && i === s.pos ? ' badk' : ''}">${ARROW[k]}</span>`).join('');
  const btns = ['L', 'U', 'D', 'R'].map(k => `<button class="abtn" data-g="arrow" data-v="${k}" ${s.over ? 'disabled' : ''} aria-label="${({ L: 'Left', U: 'Up', R: 'Right', D: 'Down' })[k]}">${ARROW[k]}</button>`).join('');
  gameShell(`<p class="hint">${roundLabel()} · ${s.seq.length} moves · use the arrow keys or buttons</p>
    <div class="sbar"><i style="animation-duration:${s.secs}s;animation-delay:-${Math.min(elapsed, s.secs)}s;${s.over ? 'animation-play-state:paused' : ''}"></i></div>
    <div class="sseq">${seq}</div>
    <div class="abtns">${btns}</div><p class="gmsg">${msg || '&nbsp;'}</p>`);
}
function spellKey(k) {
  const s = game.s; if (!s || s.over || game.engine !== 'spell') return;
  if (s.seq[s.pos] !== k) { s.over = true; s.bad = true; drawSpell('<span class="bad">Wrong move!</span>'); roundDone(false); return; }
  s.pos++;
  if (s.pos >= s.seq.length) { s.over = true; drawSpell('<span class="good">Combo complete!</span>'); roundDone(true); return; }
  drawSpell();
}

/* ---------- art ---------- */
const ICON = {
  crown: '<svg viewBox="0 0 32 32"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset="1" stop-color="#c08a2e"/></linearGradient></defs><path d="M4 24 2 9l8 6 6-10 6 10 8-6-2 15z" fill="url(#cg)" stroke="#5b3d0e" stroke-width="1.2" stroke-linejoin="round"/><rect x="4" y="24" width="24" height="4" rx="1" fill="#c08a2e" stroke="#5b3d0e" stroke-width="1.2"/><circle cx="16" cy="17" r="2.4" fill="#7fb8ff"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l7 9-7 9-7-9z"/></svg>',
  skull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c-4.4 0-8 3.1-8 7.4 0 2.5 1.2 4.3 3 5.4V19h10v-3.2c1.8-1.1 3-2.9 3-5.4C20 6.1 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/><path d="M10 19v2M14 19v2"/></svg>',
  pin: '<svg viewBox="0 0 30 40"><path d="M15 39C15 39 2 23 2 14a13 13 0 0 1 26 0c0 9-13 25-13 25z" fill="#e8c675" stroke="#5b3d0e" stroke-width="2"/><circle cx="15" cy="14" r="5.5" fill="#2a1d08"/></svg>'
};

/* ---------- views ---------- */
function header() {
  const l = lvl(state.xp), lo = floorXp(l), hi = floorXp(l + 1);
  const pct = Math.round((state.xp - lo) / (hi - lo) * 100);
  const r = REALMS[state.day ? state.day.realm : state.realm];
  const tabs = [["journey", "Today"], ["map", "World Map"], ["games", "Minigames"], ["hero", "Hero"], ["chronicle", "Progress"], ["settings", "⚙ Settings"]];
  return `<header class="top">
    <div class="brand">${ICON.crown}<h1>Daily Quest Master</h1></div>
    <div class="hud">
      <button class="hero-chip" data-act="view" data-v="hero" title="Change your character"><div class="crest sprcrest">${state.cls && !state.look.outfit ? `<img class="portrait" src="${HERO_ART(state.cls).portrait}" alt="">` : heroSprite()}</div>
        <div><b>${esc(state.name)}</b><small>${esc(rankOf(state.realm, state.xp))} · ${esc(state.cls ? CLASSES[state.cls].name : r.cls)}</small><span class="chgchar">✎ Change character</span></div></button>
      <div class="xp"><div class="row"><span>Level <b>${l}</b></span><span>${state.xp - lo} / ${hi - lo} XP</span></div>
        <div class="bar" role="progressbar" aria-label="XP to next level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div></div>
      <div class="streak" title="Days in a row with at least one quest done"><b>${streak()}</b> day streak</div>
    </div>
  </header>
  <nav class="tabs" role="tablist">${tabs.map(([k, t]) =>
    `<button class="tab" role="tab" data-act="view" data-v="${k}" aria-selected="${ui.view === k}">${t}${k === 'journey' && state.day && !state.day.quests.every(q => q.done) ? '<span class="dot" aria-label="in progress"></span>' : ''}${k === 'games' && readyGames().length ? `<span class="badge" aria-label="${readyGames().length} ready to play">${readyGames().length}</span>` : ''}</button>`).join('')}</nav>`;
}

function heroView() {
  const first = !state.cls;
  const cards = CLASS_IDS.map(id => {
    const c = CLASSES[id], home = REALMS[c.home], locked = !classUnlocked(id);
    return `<button class="clscard${locked ? ' locked' : ''}" data-act="pickcls" data-v="${id}" aria-pressed="${ui.pickCls === id}" ${locked ? 'disabled' : ''}>
      <span class="clsart">${classThumb(id)}<span class="clssprite">${spriteSvg(id, ui.look)}</span>${locked ? `<span class="clslock">🔒 Unlocks at level ${c.unlock}</span>` : ''}</span>
      <span class="clsbody"><small class="ptitle">${esc(c.title)}</small><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small>
      <span class="powtags"><span>✦ ${esc(c.passive.name)}</span><span>⚡ ${esc(c.active.name)}</span></span></span></button>`;
  }).join('');
  const ready = ui.pickCls && (ui.heroName || '').trim();
  const sc = ui.pickCls && CLASSES[ui.pickCls];
  const detail = sc ? `<section class="panel pathdetail">
      <div class="pdart">${classThumb(ui.pickCls)}<span class="clssprite big">${spriteSvg(ui.pickCls, ui.look)}</span></div>
      <div><small class="ptitle">${esc(sc.title)}</small><h2>The ${esc(sc.name)}</h2>
        <p class="story">${esc(sc.story)}</p>
        <div class="powers">
          <div class="pow"><span class="powtype">Passive · always on</span><b>✦ ${esc(sc.passive.name)}</b><span>${esc(sc.passive.desc)}</span></div>
          <div class="pow"><span class="powtype">Active · once a day</span><b>⚡ ${esc(sc.active.name)}</b><span>${esc(sc.active.desc)}</span></div>
          <div class="pow"><span class="powtype">Home realm</span><b>⌂ ${esc(REALMS[sc.home].name)}</b><span>Every quest there gives +50% XP. Ranks: ${esc(REALMS[sc.home].ranks.join(' → '))}.</span></div>
        </div></div></section>` : '';
  return `<section class="panel herohead">
      <h2>${first ? 'Create your hero' : 'Hero & Path'}</h2>
      <p class="hint">${first ? 'Name your hero and choose a path. Each path has its own story, a passive power that is always on, an active power you can use once a day, and a home realm where quests give +50% XP.' : 'Change your name or path at any time. Your XP and history stay the same.'}</p>
      <label class="namefield"><span>Hero name</span><input id="heroname" type="text" maxlength="24" placeholder="Enter a name" value="${esc(ui.heroName)}"></label>
    </section>
    <section class="panel charmaker">
      <div class="charpreview"><div class="charstage">${spriteSvg(ui.pickCls, ui.look, 'big')}${petImg(ui.look, 'stagepet')}</div>
        <small>${ui.pickCls ? 'The ' + esc(CLASSES[ui.pickCls].name) : 'Pick a path below'}${ui.look.outfit ? ' · ' + esc(OUTFITS[ui.look.outfit - 1].name) + ' outfit' : ''}${ui.look.pet ? ' & ' + esc(PETS[ui.look.pet - 1].name) : ''}</small>
        ${ui.pickCls ? `<div class="poses"><img src="${HERO_ART(ui.pickCls).portrait}" alt="Portrait" title="Portrait"><img src="${HERO_ART(ui.pickCls).attack}" alt="Attack" title="Attack"><img src="${HERO_ART(ui.pickCls).skill}" alt="Skill" title="Skill"></div>` : ''}</div>
      <div class="charopts">
        <h2>Your character</h2>
        <p class="hint" style="margin-bottom:8px">Your path decides your hero: each one has its own character, portrait and battle moves. ${first ? '' : 'Changes save straight away.'}</p>
        <div class="optrow"><span>Outfit</span><div class="avatars">
          <button class="avtile" data-act="look" data-k="outfit" data-v="0" aria-pressed="${!ui.look.outfit}" title="Your path's own outfit">${ui.pickCls ? `<img src="${HERO_ART(ui.pickCls).idle}" alt="">` : '<span class="nopet">?</span>'}<small>${ui.pickCls ? esc(CLASSES[ui.pickCls].name) : 'Path'}</small></button>
          ${OUTFITS.map(a => outfitUnlocked(a.id)
            ? `<button class="avtile" data-act="look" data-k="outfit" data-v="${a.id}" aria-pressed="${ui.look.outfit === a.id}" title="${esc(a.name)}"><img src="${a.img}" alt=""><small>${esc(a.name)}</small></button>`
            : `<button class="avtile locked" disabled title="${esc(a.name)} — unlocks at level ${REWARD_LV.outfit[a.id]}"><img src="${a.img}" alt=""><small>🔒 Lv ${REWARD_LV.outfit[a.id]}</small></button>`).join('')}
        </div></div>
        <div class="optrow"><span>Companion</span><div class="avatars pets">
          <button class="avtile" data-act="look" data-k="pet" data-v="0" aria-pressed="${!ui.look.pet}" title="No companion"><span class="nopet">—</span><small>None</small></button>
          ${PETS.map(p => petUnlocked(p.id)
            ? `<button class="avtile" data-act="look" data-k="pet" data-v="${p.id}" aria-pressed="${ui.look.pet === p.id}" title="${esc(p.name)}: ${esc(p.desc)}"><img src="${p.img}" alt=""><small>${esc(p.name)}</small></button>`
            : `<button class="avtile locked" disabled title="${esc(p.name)} — unlocks at level ${REWARD_LV.pet[p.id]}"><img src="${p.img}" alt=""><small>🔒 Lv ${REWARD_LV.pet[p.id]}</small></button>`).join('')}
        </div></div>
        <div class="row" style="margin-top:6px"><button class="btn ghost small" data-act="lookrandom">🎲 Random look</button></div>
      </div>
    </section>
    <h2 class="choosehead">Choose your path</h2>
    <div class="clsgrid" role="group" aria-label="Choose a path">${cards}</div>
    ${detail}
    <div class="row herofoot">
      ${first ? `<button class="btn gold" id="herogo" data-act="createhero" ${ready ? '' : 'disabled'}>Begin your adventure</button>
      <span class="hint" id="herohint">${ready ? '' : !ui.pickCls ? 'Pick a path to continue.' : 'Enter a name to continue.'}</span>`
      : '<button class="btn gold" data-act="view" data-v="map">Done — back to the map</button><span class="hint">Your changes are already saved.</span>'}
    </div>
    ${first ? '' : hoardView()}`;
}

/* ---------- level rewards: tiles, road, level-up screen ---------- */
function rewardTile([type, id]) {
  if (type === 'outfit') { const o = OUTFITS[id - 1]; return `<span class="rw"><img src="${o.img}" alt=""><small>${esc(o.name)} outfit</small></span>`; }
  if (type === 'pet') { const p = PETS[id - 1]; return `<span class="rw"><img src="${p.img}" alt=""><small>${esc(p.name)} companion</small></span>`; }
  if (type === 'item') { const it = ITEMS[id - 1]; return `<span class="rw rar-${it.rarity}"><img src="${it.img}" alt=""><small>${esc(it.name)}</small></span>`; }
  if (type === 'realm') { const pth = pathOfRealm(id); return `<span class="rw realm"><span class="rwthumb">${realmThumb(id)}</span><small>${esc(REALMS[id].name)}${pth ? ' + ' + esc(CLASSES[pth].name) + ' path' : ''}</small></span>`; }
  return '';
}
function levelRoad() {
  const L = lvl(state.xp), toNext = floorXp(L + 1) - state.xp;
  const cards = LEVELS.map(c => {
    const st = c.lv < L ? 'past' : c.lv === L ? 'now' : 'future';
    return `<li class="lvcard ${st}"><div class="lvnum">${c.lv}</div><div class="lvbody">
      <b>${st === 'future' ? 'Chapter ' + c.lv : esc(c.title)}</b>
      <p>${st === 'future' ? (c.lv === L + 1 ? `${toNext} XP to go.` : `Reach level ${c.lv} to read this chapter.`) : esc(c.story)}</p>
      <div class="rws">${c.rewards.map(rewardTile).join('')}</div></div>
      ${st === 'now' ? '<span class="lvhere">You are here</span>' : st === 'past' ? '<span class="lvdone">✓</span>' : ''}</li>`;
  }).join('');
  return `<section class="panel"><h2>Road of Levels</h2><p class="hint">Every level is a new chapter with new rewards. You are level ${L}${L < LEVELS.length ? `, ${toNext} XP from level ${L + 1}` : ' — the end of the road'}.</p><ol class="lvroad">${cards}</ol></section>`;
}
/* Called after every render: if the hero reached new levels, show the chapter and hand out its rewards once. */
function checkLevelUp() {
  if (!state.cls) return;
  const L = Math.min(lvl(state.xp), LEVELS.length);
  if (state.seenLevel == null) { state.seenLevel = L; save(); return; }
  if (L <= state.seenLevel || game || document.getElementById('lvlup')) return;
  const from = state.seenLevel + 1, to = L;
  const chapters = LEVELS.filter(c => c.lv >= from && c.lv <= to);
  chapters.forEach(c => c.rewards.forEach(([t, id]) => { if (t === 'item') grantLoot(ITEMS[id - 1]); }));
  state.seenLevel = L; save();
  const last = chapters[chapters.length - 1];
  const o = document.createElement('div'); o.id = 'lvlup'; o.className = 'gameov';
  o.innerHTML = `<div class="gamebox lvbox" role="dialog" aria-modal="true" aria-label="Level ${to}">
    <div class="lvhead"><img class="lvface" src="${FACES.proud}" alt=""><div><small>Level up!</small><h2>Level ${to} · ${esc(last.title)}</h2><p class="hint">You are now ${esc(rankOf(state.realm, state.xp))}.</p></div></div>
    <div class="gamebody">${chapters.map(c => `<p class="gstory">${esc(c.story)}</p>`).join('')}
      <h3>Unlocked</h3><div class="rws big">${chapters.flatMap(c => c.rewards).map(rewardTile).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="btn gold" data-lv="ok">Continue</button><button class="btn ghost" data-lv="hero">Try on new looks</button></div></div></div>`;
  document.body.appendChild(o);
  confetti();
  o.onclick = ev => { const b = ev.target.closest('[data-lv]'); if (!b) return; o.remove(); if (b.dataset.lv === 'hero') { ui.view = 'hero'; ui.look = Object.assign({}, state.look); ui.pickCls = state.cls; ui.heroName = state.name; } render();
    // If the boss became available while this screen was open, start it now.
    const d = state.day;
    if (b.dataset.lv === 'ok' && d && d.quests.length && d.quests.every(q => q.done) && !(d.games && d.games.boss != null)) setTimeout(() => openGame('boss'), 400);
  };
}
/* The 3-step guide at the top of the Today screen. */
function stepsBar() {
  const d = state.day, total = d ? d.quests.length : 0, done = d ? d.quests.filter(q => q.done).length : 0;
  const bossDone = d && d.games && d.games.boss != null;
  const cur = !d ? 1 : done < total ? 2 : bossDone ? 4 : 3;
  const boss = BOSSES[d ? d.realm : state.realm].foe;
  const steps = [
    ['Plan your day', d ? `${total} quest${total === 1 ? '' : 's'} planned` : 'Write today’s real tasks below'],
    ['Finish your quests', d ? `${done} of ${total} done` : 'Tick them off as you do them'],
    ['Defeat the boss', bossDone ? 'Fought today ✓' : `${boss} waits at the end`]
  ];
  return `<ol class="steps">${steps.map(([t, s], i) => `<li class="${i + 1 < cur ? 'done' : i + 1 === cur ? 'cur' : ''}"><span class="stepn">${i + 1 < cur ? '✓' : i + 1}</span><div><b>${t}</b><small>${esc(s)}</small></div></li>`).join('')}</ol>`;
}

/* An existing hero's look changes are saved immediately. */
function saveLook() { if (state.cls) { state.look = Object.assign({}, ui.look); save(); } }

/* Treasure hoard: every item found in minigames and boss fights. */
function hoardView() {
  const owned = state.items || {}, found = ITEMS.filter(it => owned[it.id]).length;
  const cells = ITEMS.map(it => owned[it.id]
    ? `<div class="hitem rar-${it.rarity}" title="${esc(it.name)} (${it.rarity})"><img src="${it.img}" alt="">${owned[it.id] > 1 ? `<i>×${owned[it.id]}</i>` : ''}<small>${esc(it.name)}</small></div>`
    : `<div class="hitem unknown" title="Not found yet"><span>?</span><small>???</small></div>`).join('');
  return `<section class="panel hoard"><h2>Treasure hoard <span class="hint">${found} of ${ITEMS.length} found</span></h2>
    <p class="hint">Bosses always drop treasure when you win. Perfect scores in encounters and Daily Trials sometimes find some too.</p><div class="hgrid">${cells}</div></section>`;
}

function mapView() {
  const cur = state.day ? state.day.realm : state.realm;
  const spots = PLAYABLE_ORDER.map(id => {
    const r = REALMS[id], locked = !isUnlocked(id);
    return `<button class="spot${ui.mapSel === id ? ' sel' : ''}${locked ? ' locked' : ' open'}" style="left:${r.spot[0]}%;top:${r.spot[1]}%" data-act="mapsel" data-v="${id}" ${locked ? `data-lock="🔒 LV ${r.unlock}"` : ''} aria-label="${esc(r.name)}${locked ? ', locked until level ' + r.unlock : ''}" title="${esc(r.name)}"></button>`;
  }).join('');
  const chips = PLAYABLE_ORDER.map(id => {
    const r = REALMS[id], locked = !isUnlocked(id);
    return `<button class="pathchip${ui.mapSel === id ? ' sel' : ''}" data-act="mapsel" data-v="${id}">${locked ? '🔒 ' : ''}${esc(r.name)}${isHome(id) ? ' <em>home</em>' : ''}${id === cur ? ' <em>you are here</em>' : ''}</button>`;
  }).join('');
  const pr = REALMS[cur];
  const pin = `<div class="pin" style="left:${pr.spot[0]}%;top:${pr.spot[1] - 3}%">${ICON.pin}</div>`;
  const sel = REALMS[ui.mapSel], locked = !isUnlocked(ui.mapSel);
  const isCur = ui.mapSel === cur;
  let action;
  if (locked) action = `<p class="lockmsg">Unlocks at level ${sel.unlock}. You are level ${lvl(state.xp)}.</p>`;
  else if (state.day && state.day.realm !== ui.mapSel) action = `<p class="hint">You're mid-journey in ${esc(REALMS[state.day.realm].name)}. End today's journey to travel here.</p><button class="btn" data-act="view" data-v="journey">Back to the journey</button>`;
  else if (state.day) action = `<button class="btn gold" data-act="view" data-v="journey">Continue the journey</button>`;
  else action = `<button class="btn gold" data-act="travel" data-v="${ui.mapSel}">${isCur ? 'Plan today here' : 'Travel here'}</button>`;
  return `<div class="pathhead"><h2>Choose a realm…</h2>
    <p class="hint">Click a glowing realm on the map, or pick one below, then press <b>${state.day ? 'Continue the journey' : 'Travel here'}</b>.</p></div>
  <div class="mapwrap">
    <div><div class="map"><img src="assets/world-map.png" alt="World map of the realms">
      <div class="cover">LV ${lvl(state.xp)} · ${state.xp} XP</div>${spots}${pin}</div>
      <div class="pathchips" role="group" aria-label="Realms">${chips}</div></div>
    <aside class="panel realmcard">
      <div class="crestimg">${realmThumb(ui.mapSel)}</div>
      <div class="meta">
        <h2>${esc(sel.name)}</h2>
        <p class="tagline">${esc(sel.tagline)}</p>
        <div class="zones">${sel.zones.map(z => `<span>${esc(z[0])}</span>`).join('')}</div>
        ${isHome(ui.mapSel) ? `<p class="lockmsg">Your home realm: +50% XP on every quest here.</p>` : ''}
        ${(() => { const pid = pathOfRealm(ui.mapSel); if (!pid) return ''; const c = CLASSES[pid];
          return `<details class="lore"><summary>${esc(c.title)} — the ${esc(c.name)}'s story</summary><p>${esc(c.story)}</p>
            <p class="hint">✦ ${esc(c.passive.name)}: ${esc(c.passive.desc)}<br>⚡ ${esc(c.active.name)}: ${esc(c.active.desc)}</p></details>`; })()}
        ${action}
      </div>
    </aside>
  </div>`;
}

/* ---------- making minigames obvious ----------
   readyGames(): everything playable right now (today's trial + unlocked, unplayed encounters).
   readyBanner(): a big call-to-action shown at the top of the main screens.
   sceneGameMarkers(): glowing buttons on the journey scene. */
function readyGames() {
  const out = [];
  const d = state.day;
  if (d) encounters(d).forEach(e => {
    if (e.open && e.score == null) {
      const boss = e.kind === 'boss', def = boss ? null : gameDef(e.ref);
      out.push({ act: 'game', v: e.key, boss, title: encTitle(d, e),
        sub: boss ? 'Boss fight · ' + e.name : ENGINE_NAME[def.engine] + ' · ' + e.name,
        art: boss ? `<img class="gicon" src="${BOSSES[d.realm].img}" alt="">` : gameIcon(def) });
    }
  });
  if (state.cls && !trialDone()) {
    const ref = trialRef(), def = gameDef(ref);
    out.push({ act: 'trial', v: '', title: def.title, sub: 'Daily Trial · ' + ENGINE_NAME[def.engine], art: gameIcon(def) });
  }
  return out;
}
function readyBanner() {
  const list = readyGames(); if (!list.length) return '';
  const more = list.length > 3 ? `<button class="rmore" data-act="view" data-v="games">+${list.length - 3} more in Minigames →</button>` : '';
  const items = list.slice(0, 3).map(g => `<button class="rcard${g.boss ? ' boss' : ''}" data-act="${g.act}" data-v="${g.v}">
      <span class="ricon">${g.art}</span><span class="rtext"><small>${esc(g.sub)}</small><b>${esc(g.title)}</b></span><span class="rplay">PLAY ▶</span></button>`).join('');
  return `<section class="readybar" aria-label="Minigames ready to play"><div class="readyhead"><span class="readypulse"></span><b>${list.length === 1 ? 'A minigame is ready!' : list.length + ' minigames are ready!'}</b><span class="hint">Win them for bonus XP and treasure.</span></div><div class="rcards">${items}${more}</div></section>`;
}
function sceneGameMarkers(d) {
  const r = REALMS[d.realm];
  return `<div class="gmarkers">${encounters(d).map(e => {
    const x = r.zones[e.zone][1] * 100;
    const st = e.score != null ? 'played' : e.open ? 'ready' : 'locked';
    const label = encTitle(d, e) + ' — ' + (st === 'played' ? 'played' : st === 'ready' ? 'click to play' : e.kind === 'boss' ? 'finish every quest' : 'reach ' + e.name);
    const art = e.kind === 'boss' ? `<img src="${BOSSES[d.realm].img}" alt="">` : gameIcon(gameDef(e.ref));
    return `<button class="gmk ${st}${e.kind === 'boss' ? ' boss' : ''}" style="left:${x}%" ${st === 'ready' ? `data-act="game" data-v="${e.key}"` : 'disabled'} title="${esc(label)}" aria-label="${esc(label)}">${art}${st === 'played' ? '<i>✓</i>' : ''}</button>`;
  }).join('')}</div>`;
}

/* ---------- Minigames tab: everything playable, in one place ---------- */
function gamesView() {
  const d = state.day;
  const enc = d ? `<section class="panel"><h2>Today's journey encounters</h2>
      ${encountersPanel(d).replace(/^<section class="panel"><h3>Encounters<\/h3>/, '<div>').replace(/<\/section>$/, '</div>')}</section>`
    : `<section class="panel"><h2>Today's journey encounters</h2><p class="hint">Start today's journey and an encounter appears at each place on the path, with a boss fight at the end.</p>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="view" data-v="journey">Plan today's journey</button></div></section>`;
  const card = (ref, place, locked, lockLv) => {
    const def = gameDef(ref);
    return `<div class="gcard${locked ? ' locked' : ''}"><div class="gcardart">${gameIcon(def)}</div>
      <div class="gcardbody"><small>${esc(place)}</small><b>${esc(def.title)}</b>
      <span class="etag e-${def.engine}">${ENGINE_NAME[def.engine]}</span>
      ${locked ? `<span class="hint">🔒 Level ${lockLv}</span>` : `<button class="btn small" data-act="practice" data-v="${ref}">Play</button>`}</div></div>`;
  };
  const arcade = ARCADE_IDS.map(id => card('arcade:' + id, ARCADE[id].place.replace(/^the /, 'The '), false)).join('');
  const realmCards = PLAYABLE_ORDER.map(id => ['a', 'b'].map(s => card(`realm:${id}:${s}`, REALMS[id].name, !isUnlocked(id), REALMS[id].unlock)).join('')).join('');
  const bosses = PLAYABLE_ORDER.map(id => `<div class="bosscard${isUnlocked(id) ? '' : ' locked'}"><img src="${BOSSES[id].img}" alt=""><b>${esc(BOSSES[id].foe)}</b><small>${esc(REALMS[id].name)}</small></div>`).join('');
  return `<div class="gamesgrid"><div>${trialPanel()}${enc}</div></div>
    <section class="panel"><h2>Arcade</h2><p class="hint">Six standalone games. Play them as often as you like (practice gives no XP). One of them may be your Daily Trial.</p><div class="gcards">${arcade}</div></section>
    <section class="panel"><h2>Realm games</h2><p class="hint">Each realm has two games. On a journey they appear as encounters along the path.</p><div class="gcards">${realmCards}</div></section>
    <section class="panel"><h2>Bosses</h2><p class="hint">One boss waits at the end of every biome. Finish every quest in a day to face it. Victory always drops treasure.</p><div class="bossgrid">${bosses}</div></section>`;
}

function sceneView(realmId, quests) {
  const r = REALMS[realmId];
  const total = quests ? quests.length : 0, done = quests ? quests.filter(q => q.done).length : 0;
  const first = r.zones[0][1], last = r.zones[r.zones.length - 1][1];
  const prog = total ? done / total : 0;
  const heroX = first + (last - first) * prog;
  const reachedZone = r.zones.reduce((b, z, i) => z[1] <= heroX + 0.001 ? i : b, 0);
  const img = r.pano ? `<img src="${r.pano}" alt="${esc(r.name)} panorama">` : `<div class="zoom" style="${zoomStyle(realmId, r.ar)}"></div>`;
  const labels = r.pano ? '' : r.zones.map(z => `<span class="plate zlabel" style="left:${z[1] * 100}%">${esc(z[0])}</span>`).join('');
  const hasBoss = quests && quests.some(q => q.boss);
  const stops = r.zones.map((z, i) => `<span class="stop${i <= reachedZone && quests ? ' reached' : ''}${hasBoss && i === r.zones.length - 1 ? ' boss' : ''}" style="left:${z[1] * 100}%" title="${esc(z[0])}"></span>`).join('');
  const fog = quests ? `<div class="fog" style="left:${heroX * 100}%"></div><div class="beam" style="left:${heroX * 100}%"></div>` : '';
  // Track marker (small) – the hero and pet themselves walk through the scene above it.
  const hero = quests ? `<span class="hero trackdot" style="left:${heroX * 100}%" title="${esc(state.name)}"></span>` : '';
  // The boss waits at the end of the path: glowing while waiting, knocked down once beaten.
  const B = BOSSES[realmId], bossScore = quests && state.day && state.day.games ? state.day.games.boss : undefined;
  const bossState = bossScore == null ? 'waiting' : bossScore >= 2 ? 'defeated' : 'escaped';
  const bossX = last * 100;
  const sceneBoss = state.cls ? `<div class="scboss ${bossState}" style="left:${bossX}%" title="${esc(B.foe)}">
      <img src="${B.img}" alt="${esc(B.foe)}">
      ${bossState === 'waiting' ? `<span class="scbadge">☠ ${esc(B.foe)}</span>` : bossState === 'defeated' ? '<span class="scbadge win">✓ Defeated</span>' : '<span class="scbadge lost">Escaped — back tomorrow</span>'}</div>` : '';
  // Your hero (and companion) standing at the place on the path you have reached.
  const atEnd = heroX >= last - 0.001;
  const sceneHeroX = (quests ? (atEnd ? last - 0.11 : heroX) : first) * 100;
  const sceneHero = state.cls ? `<div class="schero${bossState === 'defeated' && atEnd ? ' victory' : ''}" style="left:${sceneHeroX}%">${petImg(state.look, 'scpet')}${heroSprite(undefined, 'schero-img')}</div>` : '';
  const cap = quests
    ? `<span>Now at <b>${esc(r.zones[reachedZone][0])}</b></span><span>${done} of ${total} quests · ${earned(state.day)} XP earned today</span>`
    : `<span><b>${esc(r.name)}</b> — ${esc(r.tagline)}</span><span class="hint">${r.zones.map(z => esc(z[0])).join(' → ')}</span>`;
  return `<div class="scene-wrap"><div class="scene-scroll" id="scenescroll"><div class="scene-inner">
      <div class="scene" style="--ar:${r.ar}">${img}${labels}${sceneBoss}${fog}${sceneHero}</div>
      <div class="track"><span class="line" style="left:${first * 100}%;width:${(last - first) * 100}%"></span>
        <span class="done-line" style="left:${first * 100}%;width:${(heroX - first) * 100}%"></span>${stops}${hero}</div>
      ${quests ? sceneGameMarkers(state.day) : ''}
    </div></div><div class="scene-cap">${cap}</div></div>`;
}

function planView() {
  const r = REALMS[state.realm];
  const picks = PLAYABLE_ORDER.map(id => {
    const locked = !isUnlocked(id);
    return `<button class="rp" data-act="realm" data-v="${id}" aria-pressed="${state.realm === id}" ${locked ? 'disabled' : ''} title="${esc(REALMS[id].name)}${locked ? ' (level ' + REALMS[id].unlock + ')' : ''}">${realmThumb(id)}<span>${locked ? '🔒 Lv ' + REALMS[id].unlock : esc(REALMS[id].name.replace(/^.*?'s /, ''))}</span></button>`;
  }).join('');
  const rit = state.rituals.length
    ? `<label class="row" style="margin-top:10px"><input type="checkbox" data-act="userit" ${ui.useRituals ? 'checked' : ''}> Include daily rituals: <span class="hint">${state.rituals.map(esc).join(', ')}</span></label>`
    : `<p class="hint" style="margin-top:10px">Tip: set up daily rituals in Settings and they'll be added every day.</p>`;
  const aiNote = getKey() ? 'Claude will narrate your quests.' : 'Using stock story text. Add an Anthropic API key in Settings to have Claude narrate each quest.';
  return `${stepsBar()}${sceneView(state.realm, null)}
  <div class="plan">
    <section class="panel">
      <h2>Plan today in ${esc(r.name)}</h2>
      <p class="hint">One real task per line, up to twelve. Your longest or hardest task becomes the boss waiting at ${esc(r.zones[r.zones.length - 1][0])}.</p>
      <textarea id="tasks" aria-label="Today's tasks" placeholder="Send the client invoice&#10;Finish the onboarding screens&#10;Walk for 20 minutes" style="margin-top:10px">${esc(ui.draft)}</textarea>
      ${(() => {
        const s = suggestions();
        return `<div class="suggest"><div class="row" style="justify-content:space-between"><span class="sughead">💡 Suggested for ${state.cls ? 'a ' + esc(CLASSES[state.cls].name) : 'you'} today</span>
          <button class="btn ghost small" data-act="sugmore">More ideas</button></div>
          <div class="sugchips">${s.length ? s.map(t => `<button class="sugchip" data-act="sug" data-v="${esc(t)}">+ ${esc(t)}</button>`).join('') : '<span class="hint">All of today’s ideas are in your list. Try “More ideas”.</span>'}</div></div>`;
      })()}
      ${rit}
      ${ui.error ? `<p class="err">${esc(ui.error)}</p>` : ''}
      <div class="row" style="margin-top:12px"><button class="btn gold" data-act="start" ${ui.busy ? 'disabled' : ''}>${ui.busy ? 'Writing your day…' : 'Begin the journey'}</button><span class="hint">${aiNote}</span></div>
    </section>
    <aside class="side"><section class="panel"><h3>Realm</h3><p class="hint">Change where today's journey happens.</p><div class="realmpick">${picks}</div></section></aside>
  </div>`;
}

function journeyView() {
  if (!state.day) return planView();
  const d = state.day, r = REALMS[d.realm];
  const all = d.quests.every(q => q.done);
  const done = d.quests.filter(q => q.done).length;
  const items = d.quests.map(q => {
    const zone = r.zones[Math.min(q.zone || 0, r.zones.length - 1)][0];
    return `<li class="quest${q.boss ? ' boss' : ''}${q.done ? ' done' : ''}">
      <button class="check" id="q-${q.id}" data-act="toggle" data-v="${q.id}" aria-pressed="${q.done}" aria-label="${q.done ? 'Mark not done' : 'Mark done'}: ${esc(q.title)}">${q.done ? ICON.check : q.boss ? ICON.skull : ICON.gem}</button>
      <div class="qbody">
        <div class="qhead"><span class="qtitle">${esc(q.title)}</span>${q.boss ? '<span class="bosstag">BOSS</span>' : ''}<span class="zchip">${esc(zone)}</span></div>
        <div class="qtask">${esc(q.task)}</div>
        <p class="qsetup">${esc(setupText(q, d.realm))}</p>
        ${q.done ? `<p class="beat">${esc(q.beat)}</p>` : ''}
      </div>
      <div class="qmeta">${(() => {
          const a = q.done ? { xp: q.earned != null ? q.earned : q.xp, reasons: q.reasons || [] } : award(q, d, false);
          return `<span class="xpv" title="${esc(a.reasons.length ? 'Base ' + q.xp + ' XP · ' + a.reasons.join(' · ') : 'Base XP')}">${a.xp} XP${a.xp !== q.xp ? ' <i class="boost">▲</i>' : ''}</span>`;
        })()}
        ${q.ritual ? '<span class="zchip">ritual</span>' : ''}${q.carried ? '<span class="zchip">risen</span>' : ''}
        <button class="pips" id="d-${q.id}" data-act="diff" data-v="${q.id}" ${q.done ? 'disabled' : ''} title="Difficulty (click to change)" aria-label="Difficulty ${q.diff} of 3${q.done ? '' : ', click to change'}">${[1, 2, 3].map(n => `<i class="${n <= q.diff ? 'on' : ''}"></i>`).join('')}</button>
        ${q.done ? '' : `<button class="x" data-act="remove" data-v="${q.id}" aria-label="Remove quest ${esc(q.title)}" title="Remove">×</button>`}
      </div></li>`;
  }).join('');
  const C = 2 * Math.PI * 30, frac = d.quests.length ? done / d.quests.length : 0;
  return `${stepsBar()}${sceneView(d.realm, d.quests)}
  <div class="journey">
    <div>
      <section class="panel"><h2>${esc(r.name)}, today</h2><p class="intro">${esc(d.intro)}</p>
        ${ui.error ? `<p class="err">${esc(ui.error)}</p>` : ''}</section>
      <ul class="quests">${items}</ul>
      ${all ? `<section class="panel epilogue"><h2>Day cleared</h2><p class="intro" style="margin:0 auto">${esc(d.epilogue)}</p><p class="hint" style="margin-top:8px">+${earned(d)} XP today</p></section>` : ''}
      <section class="panel addpanel"><h3>Add a quest</h3>
        <div class="row" style="margin-top:8px"><input id="add" type="text" aria-label="New task" placeholder="Another task for today" value="${esc(ui.addDraft)}" style="flex:1;min-width:200px">
        <button class="btn" data-act="add" ${ui.busy ? 'disabled' : ''}>${ui.busy ? 'Writing…' : 'Add'}</button></div>
        <div class="row" style="justify-content:space-between;margin-top:12px"><span class="sughead">💡 Ideas for today</span><button class="btn ghost small" data-act="sugmore">More ideas</button></div>
        <div class="sugchips">${suggestions().slice(0, 5).map(t => `<button class="sugchip" data-act="sugadd" data-v="${esc(t)}" ${ui.busy ? 'disabled' : ''}>+ ${esc(t)}</button>`).join('') || '<span class="hint">No new ideas. Try “More ideas”.</span>'}</div></section>
      <div class="endday">${ui.confirmEnd
          ? '<span class="hint">End today and save it to your Progress? Unfinished quests stay unfinished.</span><button class="btn gold small" data-act="endyes">End and archive</button><button class="btn ghost small" data-act="endno">Keep going</button>'
          : '<span class="hint">Done for today? The day also ends on its own at midnight.</span><button class="btn ghost small" data-act="endask">End the day early</button>'}</div>
    </div>
    <aside class="side">
      <section class="panel progress-ring">
        <svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="30" fill="none" stroke="#352b55" stroke-width="7"/>
          <circle cx="38" cy="38" r="30" fill="none" stroke="${r.color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 38 38)" style="transition:stroke-dashoffset .6s"/></svg>
        <div><div class="big">${done}/${d.quests.length}</div><div class="hint">quests done · ${earned(d)} XP</div></div>
      </section>
      ${state.cls ? (() => {
        const c = CLASSES[state.cls], st = powerStatus(d);
        return `<section class="panel powerpanel"><h3>Powers of the ${esc(c.name)}</h3>
          <div class="pow"><b>✦ ${esc(c.passive.name)}</b><span>${esc(c.passive.desc)}</span></div>
          <div class="pow"><b>⚡ ${esc(c.active.name)}</b><span>${esc(c.active.desc)}</span></div>
          <div class="row" style="margin-top:8px"><button class="btn ${st.can ? 'gold' : ''} small" data-act="usepower" ${st.can ? '' : 'disabled'}>Use ${esc(c.active.name)}</button></div>
          <p class="hint" style="margin-top:6px">${esc(st.label)}</p></section>`;
      })() : ''}
      ${encountersPanel(d)}
    </aside>
  </div>`;
}

function chronicleView() {
  const hist = state.history.slice();
  if (state.day) hist.push({ date: state.day.date, realm: state.day.realm, done: state.day.quests.filter(q => q.done).length, total: state.day.quests.length, xp: earned(state.day), live: true });
  const totalDone = hist.reduce((n, h) => n + h.done, 0);
  const cleared = hist.filter(h => h.total && h.done === h.total).length;
  const best = Math.max(state.bestStreak, streak());
  const by = {}; hist.forEach(h => { by[h.date] = h; });
  const days = []; const d = new Date(); d.setDate(d.getDate() - 13);
  for (let i = 0; i < 14; i++) { days.push(dkey(d)); d.setDate(d.getDate() + 1); }
  const maxT = Math.max(1, ...days.map(k => by[k] ? by[k].total : 0));
  const bars = days.map(k => {
    const h = by[k];
    const ht = h ? Math.max(3, Math.round(h.done / maxT * 100)) : 0;
    const cls = h && h.total && h.done === h.total ? 'full' : 'part';
    return `<div title="${k}: ${h ? h.done + ' of ' + h.total + ' quests' : 'no journey'}"><i class="${cls}" style="height:${ht}%"></i></div>`;
  }).join('');
  const labs = days.map(k => `<span>${+k.slice(8)}</span>`).join('');
  const realmCounts = {}; hist.forEach(h => { realmCounts[h.realm] = (realmCounts[h.realm] || 0) + h.done; });
  const fav = Object.keys(realmCounts).sort((a, b) => realmCounts[b] - realmCounts[a])[0];
  const rows = hist.slice().reverse().slice(0, 30).map(h =>
    `<tr><td>${esc(h.date)}${h.live ? ' (today)' : ''}</td><td>${esc(REALMS[h.realm] ? REALMS[h.realm].name : h.realm || '—')}</td><td class="n">${h.done} / ${h.total}</td><td class="n">${h.xp}</td></tr>`).join('');
  return `${levelRoad()}<h2 class="sechead">Your record</h2><div class="stats">
      <div class="stat"><b>${totalDone}</b><span>quests completed</span></div>
      <div class="stat"><b>${cleared}</b><span>days fully cleared</span></div>
      <div class="stat"><b>${best}</b><span>best streak (days)</span></div>
      <div class="stat"><b>${state.xp}</b><span>total XP · level ${lvl(state.xp)}</span></div>
      <div class="stat"><b style="font-size:18px;line-height:1.6">${fav ? esc(REALMS[fav].name) : '—'}</b><span>favourite realm</span></div>
    </div>
    <section class="panel" style="margin-top:16px"><h2>Quests completed, last 14 days</h2>
      <div class="hist" role="img" aria-label="Quests completed per day over the last 14 days">${bars}</div><div class="histlab">${labs}</div>
      <div class="legend"><span><i style="background:var(--gold)"></i>Day cleared</span><span><i style="background:#b69cff"></i>Partly done</span></div></section>
    <section class="panel"><h2>Journey log</h2>${rows ? `<table class="log"><thead><tr><th>Date</th><th>Realm</th><th style="text-align:right">Quests</th><th style="text-align:right">XP</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="hint">No journeys yet. Plan your first day from the World Map.</p>'}</section>`;
}

function settingsView() {
  const key = getKey();
  return `<section class="panel"><h2>Hero</h2><p class="hint">${esc(state.name)}, ${state.cls ? esc(CLASSES[state.cls].name) + ' of ' + esc(REALMS[CLASSES[state.cls].home].name) : 'no class chosen yet'}.</p>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="view" data-v="hero">Change name or class</button></div></section>
    <section class="panel"><h2>Daily rituals</h2><p class="hint">Tasks you do every day. One per line. They're added to each new journey (you can untick them when planning).</p>
      <textarea id="rituals" style="margin-top:10px;min-height:110px" placeholder="Drink water&#10;Stretch for 10 minutes">${esc(state.rituals.join('\n'))}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="saverit">Save rituals</button></div></section>
    <section class="panel"><h2>Claude narration (optional)</h2>
      <p class="hint">Paste an Anthropic API key and Claude writes a custom title, setup and payoff for every quest. The key is kept only in this browser's storage and sent only to api.anthropic.com. Each day you plan costs a small amount of API usage. Without a key, stock story text is used.</p>
      <div class="form" style="margin-top:10px"><label><span>API key ${key ? '(saved)' : ''}</span><input id="apikey" type="password" autocomplete="off" placeholder="${key ? '••••••••' + esc(key.slice(-4)) : 'sk-ant-…'}"></label>
      <div class="row"><button class="btn" data-act="savekey">Save key</button>${key ? '<button class="btn ghost" data-act="clearkey">Remove key</button>' : ''}</div></div></section>
    <section class="panel"><h2>Save data</h2><p class="hint">Progress is saved in this browser. Export a backup to move it to another browser or computer. The API key is never exported.</p>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="export">Export backup</button>
        <label class="btn" style="cursor:pointer">Import backup<input id="import" type="file" accept="application/json" hidden></label>
        ${ui.confirmReset ? '<button class="btn" style="border-color:#ff7a6b;color:#ff9f93" data-act="resetyes">Yes, erase everything</button><button class="btn ghost" data-act="resetno">Cancel</button>' : '<button class="btn ghost" data-act="resetask">Reset progress</button>'}</div></section>`;
}

function render() {
  const views = { hero: heroView, games: gamesView, map: mapView, journey: journeyView, chronicle: chronicleView, settings: settingsView };
  const accent = REALMS[state.day ? state.day.realm : state.realm].color;
  document.documentElement.style.setProperty('--accent', accent);
  const scroller = $('#scenescroll'); const sx = scroller ? scroller.scrollLeft : null;
  const banner = state.cls && !['hero', 'settings', 'games'].includes(ui.view) ? readyBanner() : '';
  $('#app').innerHTML = `<div class="shell">${header()}<main>${banner}${views[ui.view]()}</main></div>`;
  const sc = $('#scenescroll');
  if (sc && sc.scrollWidth > sc.clientWidth) {
    const hero = sc.querySelector('.hero');
    if (hero) sc.scrollLeft = Math.max(0, hero.offsetLeft - sc.clientWidth / 2);
    else if (sx != null) sc.scrollLeft = sx;
  }
  if (ui.focus) { const el = document.getElementById(ui.focus); if (el) el.focus(); ui.focus = ""; }
  checkLevelUp();
}

/* ---------- fx ---------- */
let toastT;
function toast(m, mood) {
  if (!mood) mood = /^Level|you are now/.test(m) ? 'proud' : /unlocked|Welcome|appears|rise|!$/.test(m) && !/XP/.test(m) ? 'shock'
    : /XP|cleared|saved|added|defeated/i.test(m) ? 'happy' : /fail|erased|removed|not a valid|already/i.test(m) ? 'sad' : 'calm';
  const t = $('#toast');
  t.innerHTML = `<img class="tface" src="${FACES[mood] || FACES.calm}" alt=""><span>${esc(m)}</span>`;
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800);
}
function confetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fx = $('#fx'); const cols = ['#e8c675', '#b69cff', '#ff7a6b', '#7cc464', '#7fb8ff', '#f3e9ff'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw'; p.style.background = pick(cols);
    p.style.animationDuration = (1.8 + Math.random() * 1.8) + 's'; p.style.animationDelay = Math.random() * .5 + 's';
    fx.appendChild(p); setTimeout(() => p.remove(), 4200);
  }
}

/* ---------- events ---------- */
const app = $('#app');
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act, v = b.dataset.v;
  switch (a) {
    case 'view': ui.view = state.cls ? v : 'hero'; if (v === "hero") { ui.look = Object.assign({}, state.look); ui.pickCls = state.cls; ui.heroName = state.name === 'Wanderer' ? '' : state.name; } ui.error = ''; ui.confirmEnd = false; ui.confirmReset = false; if (v === 'map') ui.mapSel = state.day ? state.day.realm : state.realm; render(); window.scrollTo(0, 0); break;
    case 'mapsel': ui.mapSel = v; render(); break;
    case 'pickcls': if (classUnlocked(v)) {
      ui.pickCls = v;
      if (state.cls && state.cls !== v) { state.cls = v; save(); toast('You are now a ' + CLASSES[v].name + '.'); }
      render(); const pd = document.querySelector('.pathdetail'); if (pd && pd.scrollIntoView) pd.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } break;
    case 'usepower': usePower(); break;
    case 'look': { const k = b.dataset.k; ui.look[k] = k === 'hair' ? v : +v; saveLook(); render(); break; }
    case 'lookrandom': ui.look = { skin: Math.floor(Math.random() * SKINS.length), hair: pick(HAIR_STYLES)[0], hairColor: Math.floor(Math.random() * HAIR_COLORS.length),
      outfit: pick([0].concat(OUTFITS.filter(o => outfitUnlocked(o.id)).map(o => o.id))), pet: pick([0].concat(PETS.filter(p => petUnlocked(p.id)).map(p => p.id))) }; saveLook(); render(); break;
    case 'game': openGame(v); break;
    case 'trial': openTrial(); break;
    case 'sug': addSuggestion(v); break;
    case 'sugmore': ui.sugShuffle++; render(); break;
    case 'createhero': {
      const name = (ui.heroName || '').trim().slice(0, 24); if (!name || !ui.pickCls) break;
      const first = !state.cls;
      state.name = name; state.cls = ui.pickCls; state.look = Object.assign({}, ui.look);
      if (first && !state.day) state.realm = CLASSES[state.cls].home;
      ui.mapSel = state.day ? state.day.realm : state.realm;
      save(); ui.view = 'map'; render(); window.scrollTo(0, 0);
      toast(first ? 'Welcome, ' + name + ' the ' + CLASSES[state.cls].name + '. Choose your path!' : 'Hero saved');
      break;
    }
    case 'travel': if (isUnlocked(v) && !state.day) { state.realm = v; save(); ui.view = 'journey'; ui.focus = 'tasks'; render(); } break;
    case 'realm': if (isUnlocked(v)) { state.realm = v; save(); render(); } break;
    case 'start': startDay(); break;
    case 'add': addQuest(); break;
    case 'sugadd': addQuest(v); break;
    case 'practice': openPractice(v); break;
    case 'toggle': toggle(v); break;
    case 'diff': cycleDiff(v); break;
    case 'remove': removeQuest(v); break;
    case 'endask': ui.confirmEnd = true; render(); break;
    case 'endno': ui.confirmEnd = false; render(); break;
    case 'endyes': ui.confirmEnd = false; ui.error = ''; archive(); save(); toast('Day saved to your Progress.'); render(); break;
    case 'saverit':
      state.rituals = ($('#rituals').value || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 10);
      save(); toast('Rituals saved'); render(); break;
    case 'savekey': { const k = ($('#apikey').value || '').trim(); if (!k) { toast('Paste a key first'); break; } setKey(k); toast('API key saved'); render(); break; }
    case 'clearkey': setKey(''); toast('API key removed'); render(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; link.download = 'daily-quest-master-' + today() + '.json'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000); break;
    }
    case 'resetask': ui.confirmReset = true; render(); break;
    case 'resetno': ui.confirmReset = false; render(); break;
    case 'resetyes': state = blank(); ui.confirmReset = false; ui.mapSel = state.realm; ui.pickCls = null; ui.heroName = ''; ui.view = 'hero'; save(); toast('Progress erased'); render(); break;
  }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'tasks') ui.draft = t.value;
  else if (t.id === 'add') ui.addDraft = t.value;
  else if (t.id === 'heroname') {
    ui.heroName = t.value;
    if (state.cls && t.value.trim()) {   // existing hero: rename straight away
      state.name = t.value.trim().slice(0, 24); save();
      const hc = document.querySelector('.hero-chip b'); if (hc) hc.textContent = state.name;
    }
    const ready = ui.pickCls && t.value.trim(); const go = $('#herogo'), hint = $('#herohint');
    if (go) go.disabled = !ready;
    if (hint) hint.textContent = ready ? '' : !ui.pickCls ? 'Pick a class to continue.' : 'Enter a name to continue.';
  }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.act === 'userit') { ui.useRituals = t.checked; return; }
  if (t.id === 'import' && t.files && t.files[0]) {
    const f = t.files[0];
    f.text().then(txt => { state = normalize(JSON.parse(txt)); rollover(); save(); ui.mapSel = state.realm; if (!state.cls) ui.view = 'hero'; toast('Backup imported'); render(); })
      .catch(() => toast('That file is not a valid backup'));
  }
});
app.addEventListener('keydown', e => {
  if (e.target.id === 'add' && e.key === 'Enter') { e.preventDefault(); addQuest(); }
  if (e.target.id === 'tasks' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); startDay(); }
});
// Check for a new day when the tab regains focus.
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.day && state.day.date !== today()) { rollover(); render(); } });

/* ---------- error reporting ----------
   If anything breaks, say so on screen instead of silently ignoring clicks. */
function showError(msg) {
  let b = document.getElementById('errbar');
  if (!b) { b = document.createElement('div'); b.id = 'errbar'; b.setAttribute('role', 'alert'); document.body.appendChild(b); }
  b.innerHTML = '<b>Something went wrong.</b> ' + esc(String(msg).slice(0, 300)) + ' <button onclick="this.parentNode.remove()">Dismiss</button>';
}
window.addEventListener('error', e => showError(e.message + (e.lineno ? ' (app.js line ' + e.lineno + ')' : '')));
window.addEventListener('unhandledrejection', e => showError(e.reason && e.reason.message || e.reason));

/* ---------- boot ---------- */
rollover();
state.seenUnlocks = Array.from(new Set(state.seenUnlocks.concat(REALM_IDS.filter(isUnlocked))));
save();
render();
})();
