// The story, our own and not from the games. A star broke apart over Mt. Silver; its shards unsettle
// the strongest Pokemon of each big zone, and you calm them one at a time, Kanto then Johto.
// A page is [speaker, text] or [speaker, text, unit] (that Pokemon's portrait is shown).
// Pages play once each: the prologue before your first battle, an area's `intro` when you first
// set out in it, its `outro` when you first clear its last level. {partner} is your first Pokemon.
const OAK = 'Prof. Oak';
const ELM = 'Prof. Elm';
const NOTE = 'Story';
const STAR = '???';

export const PROLOGUE = [
  [NOTE, 'Seven nights ago a star broke apart over Mt. Silver, and its pieces fell all across Kanto and Johto.'],
  [NOTE, 'Since then the ground has hummed. Gentle Pokémon turn on travellers, and strange eggs lie glowing in the grass.'],
  [OAK, 'I have looked at one of those pieces. It sings, very quietly, and any Pokémon that listens too long forgets itself.'],
  [OAK, 'The strongest Pokémon of each region of the land picked up a shard. Calm them, bring the shards home, and the humming should stop.'],
  [OAK, 'I am too old to chase falling stars. You are not. Take care of {partner}, and let {partner} take care of you.'],
];

export const SCENES = {
  route1: {
    intro: [
      [OAK, 'Start on Route 1. Even the Pidgey there have been dive-bombing the postman.'],
      [OAK, 'Something big and proud rules the sky near Viridian. I would bet my notebook it has the first shard.'],
    ],
    outro: [
      [NOTE, 'Pidgeot shakes its head as if waking from a bad dream, and drops a splinter of pale light at your feet.', 'pidgeot'],
      [OAK, 'The first shard! Warm, is it not? Put it somewhere safe. North of Viridian the trees are buzzing.'],
    ],
  },
  'viridian-forest': {
    intro: [
      [OAK, 'Viridian Forest is usually good for a nap. Today the bug catchers ran out of it screaming.'],
      [OAK, 'The Beedrill are guarding something at the heart of the hive. Watch your step, and watch for poison.'],
    ],
    outro: [
      [NOTE, 'The swarm falls quiet all at once. Their queen sets down the second shard and flies off without a fuss.', 'beedrill'],
      [OAK, 'Two. And a pattern: the shard goes to whoever is strongest. Mt. Moon has some very large neighbours.'],
    ],
  },
  'mt-moon': {
    intro: [
      [OAK, 'Mt. Moon has always collected things that fall from the sky. The Clefairy used to dance around them.'],
      [OAK, 'They are not dancing now. Something is tunnelling under the cave, and the whole mountain shakes with it.'],
    ],
    outro: [
      [NOTE, 'Onix lowers its great stone head and sleeps. The shard it was coiled around rolls free.', 'onix'],
      [STAR, '...three of me... gathered... who is carrying me?'],
      [OAK, 'Did you hear that? No? Hm. The shards were humming. For a moment it sounded like words.'],
    ],
  },
  'cerulean-cape': {
    intro: [
      [OAK, 'Fishermen at Cerulean say the sea is boiling. It is not. Something under it is thrashing.'],
      [OAK, 'Swimmers and fliers will fight from where your claws cannot reach. Bring moves that carry.'],
    ],
    outro: [
      [NOTE, 'Gyarados sinks without a roar. The tide brings the fourth shard to the end of the bridge.', 'gyarados'],
      [OAK, 'Half of Kanto\'s shards. The docks at Vermilion lost all their lights last night. You can guess why.'],
    ],
  },
  'vermilion-harbor': {
    intro: [
      [OAK, 'The harbour is drinking its own power. Sparks crawl up the cranes and no ship dares leave.'],
      [OAK, 'Whatever sits in the middle of it is charged to the ears. Ground yourself, if you can.'],
    ],
    outro: [
      [NOTE, 'The lamps come back on one by one. Electabuzz yawns and hands over the shard as if it were litter.', 'electabuzz'],
      [OAK, 'Five. I am told that the candles in Lavender Tower will not stay lit. Go gently there.'],
    ],
  },
  'lavender-tower': {
    intro: [
      [OAK, 'In Lavender the old clay guardians have stood up, and the graves are not quiet.'],
      [STAR, '...so many sleeping here... I only wanted someone to answer me...'],
    ],
    outro: [
      [NOTE, 'Gengar\'s grin fades into something almost sorry. The sixth shard lies cold on the floor.', 'gengar'],
      [OAK, 'It was calling out, and the spirits answered. These shards are lonely, I think, not wicked.'],
    ],
  },
  'cinnabar-volcano': {
    intro: [
      [OAK, 'Cinnabar has woken. A bird of fire circles the crater and the lava rises when it screams.'],
      [OAK, 'Fire and ground Pokémon live in that heat. Water will serve you better than courage.'],
    ],
    outro: [
      [NOTE, 'Moltres folds its wings. The mountain sighs, and the seventh shard cools from white to silver.', 'moltres'],
      [OAK, 'You calmed Moltres! One shard of Kanto is left, high on Victory Road.'],
    ],
  },
  'victory-road': {
    intro: [
      [OAK, 'The League has closed its doors. A Dragonite will let nobody up the road.'],
      [OAK, 'Dragonite are the kindest creatures I know. If one is this angry, the shard has hold of it badly.'],
    ],
    outro: [
      [NOTE, 'Dragonite bows its head and carries you down the mountain itself, the eighth shard in its paws.', 'dragonite'],
      [STAR, '...half of me is still cold... west... come and find the rest...'],
      [OAK, 'West is Johto. My friend Professor Elm will meet you in New Bark Town.'],
    ],
  },
  route29: {
    intro: [
      [ELM, 'Oh, you made it! I am Elm. Sorry, I have not slept. Nobody has, with the owls hooting at noon.'],
      [ELM, 'A Noctowl has taken the road to Violet City. It never blinks now. Start there, please.'],
    ],
    outro: [
      [NOTE, 'Noctowl blinks, slowly, and lets the ninth shard drop from its talons.', 'noctowl'],
      [ELM, 'Wonderful! Oak said you were good. My instruments point down into Union Cave next.'],
    ],
  },
  'union-cave': {
    intro: [
      [ELM, 'Something metal is grinding through the rock of Union Cave. Miners hear it even on Fridays, when nobody digs.'],
      [ELM, 'Bring something that hits hard on the special side. Iron shrugs off claws.'],
    ],
    outro: [
      [NOTE, 'Steelix uncoils and the grinding stops. The tenth shard was lodged between two of its links.', 'steelix'],
      [ELM, 'Ten! The shards have started pulling toward each other. I had to tie the box shut.'],
    ],
  },
  'ilex-forest': {
    intro: [
      [ELM, 'The charcoal makers will not go into Ilex Forest. The shrine there has begun to glow.'],
      [STAR, '...this old place remembers falling things... it knows my name... I do not...'],
    ],
    outro: [
      [NOTE, 'Heracross sets the shard on the shrine steps, bows to it, and bows to you.', 'heracross'],
      [ELM, 'It does not know its own name? Then perhaps it is not a stone at all. North to Ecruteak.'],
    ],
  },
  'burned-tower': {
    intro: [
      [ELM, 'Three great beasts once slept under the Burned Tower. One of them is awake and in a temper.'],
      [ELM, 'The old stories say they were given life again by something that came from the sky. Be respectful.'],
    ],
    outro: [
      [NOTE, 'Entei studies you for a long while. Then it leaves the shard in the ashes and is gone.', 'entei'],
      [ELM, 'It could have kept it. I think it decided to trust you.'],
    ],
  },
  'olivine-harbor': {
    intro: [
      [ELM, 'The lighthouse at Olivine is blazing so bright that ships steer away from it.'],
      [ELM, 'Its Ampharos has always been gentle. It will be frightened too. Do be quick.'],
    ],
    outro: [
      [NOTE, 'The beam softens to its old gold. Ampharos nuzzles {partner} and gives up the shard.', 'ampharos'],
      [ELM, 'Thirteen. And a report of a red Gyarados in a storm up at the Lake of Rage.'],
    ],
  },
  'lake-of-rage': {
    intro: [
      [ELM, 'It has rained on Mahogany for six days. The lake is churning and something red circles in it.'],
      [OAK, 'Oak here, on Elm\'s line. You calmed a Gyarados once before. This one has been listening far longer.'],
    ],
    outro: [
      [NOTE, 'The rain stops so suddenly that you hear your own breathing. A shard floats up among the lily pads.', 'gyarados'],
      [STAR, '...almost whole... the cold place... then the mountain where I fell...'],
    ],
  },
  'ice-path': {
    intro: [
      [ELM, 'The Ice Path is the only way to Mt. Silver from here, and the north wind is standing in it.'],
      [ELM, 'Suicune cleans whatever it touches. It may be trying to wash the shard, and losing.'],
    ],
    outro: [
      [NOTE, 'Suicune breathes on the shard until it shines clear, and lays it gently in your hand.', 'suicune'],
      [OAK, 'Fifteen. Only the first piece to fall is left, the heart of it, at the top of Mt. Silver.'],
    ],
  },
  'mt-silver': {
    intro: [
      [OAK, 'This is where the star struck. The wildest Pokémon of both lands have gathered round the crater.'],
      [STAR, '...you carried me all this way... the big one will not let me go...'],
      [ELM, 'Whatever stands at the summit has had the heart of the star since the first night. {partner}, look after them.'],
    ],
    outro: [
      [NOTE, 'Tyranitar steps back from the crater. The sixteen shards leap from your bag and close around its heart.', 'tyranitar'],
      [NOTE, 'Where the light fades there is no stone, only an egg, small and warm. The humming has stopped.'],
      [STAR, '...thank you for finding me.'],
      [OAK, 'A star that was looking for someone to hatch it. Well. Keep it warm. That is a story for another day.'],
    ],
  },
};
