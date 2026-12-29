// How to play, in three levels. {{Name}} becomes that card's or symbol's drawing. The page fills in <!--sins--> and <!--haunts-->.
export const LEVELS = [
{ id: 'fundamental', name: 'Fundamentals', line: 'Enough to play your first game.', html: `
<h2>What you’re trying to do</h2>
<p>You and your rival fight <b>clashes</b>. There are two ways to win the game:</p>
<ul><li><b>Pull the tracker to your end.</b> It starts in the middle and moves one spot your way each time you win a clash you started. Three spots does it.</li>
<li><b>Run your rival out of prize cards.</b> You each start with 6. Whoever loses a clash takes one of their own into their hand. If they have to take one and there are none left, they lose the game.</li></ul>
<h2>Three cards to know first</h2>
<ul class="pics"><li>{{Beast Circle}}<span><b>A circle</b> calls familiars. It’s free, and it stays out all game.</span></li>
<li>{{Furnace Hound}}<span><b>A familiar</b> fights for you. The big number is its Power. Each one is a Beast, a Shade, a Golem or a Devil, and it needs a circle of that kind.</span></li>
<li>{{Spit}}<span><b>A hex</b> adds Power in the middle of a clash.</span></li></ul>
<h2>Your turn</h2>
<p>A turn is called a <b>ritual</b>, and you do one thing with it. Then your rival does one. You get three each a day. Here’s a good first day:</p>
<ol><li><b>Chalk a circle</b> from your hand.</li>
<li><b>Use the circle</b> to summon a familiar. It lands on one of your <b>haunts</b>, the three places in front of you. You pay with cards from your hand, one card for each symbol under its name.</li>
<li><b>Send a wave.</b> That moves your familiars from your haunts into the arena, where they can fight.</li></ol>
<h2>A clash</h2>
<ol><li>Pick who’s fighting from your arena, and pick a <b>sin</b> from the row in the middle. The sin is what you win.</li>
<li>Your rival picks who blocks.</li>
<li>Take turns casting a hex or passing. Your rival goes first. When you both pass in a row, it’s over.</li>
<li>More Power wins.</li></ol>
<p>Everyone who fought is tired after, and <b>rests</b> until tomorrow. A resting familiar can’t attack or block.</p>
<h2>Keeping a familiar overnight</h2>
<p>When you summon somebody, you can slide up to 2 more cards under them. Those are <b>bindings</b>. Each one keeps them here for a night. A familiar with none goes back to your familiar deck when the day ends, and you can summon it again tomorrow.</p>
<p>That’s enough to start. The game lights up what you can tap, so leave the rest until it comes up.</p>` },
{ id: 'basic', name: 'Basics', line: 'All the everyday rules.', html: `
<h2>A day has three parts</h2>
<ol><li><b>The Wake.</b> Everything stands up and all seven sins turn face up. You both draw until you have 6 cards. Then each of your haunts with a familiar on it pays you.</li>
<li><b>The Feud.</b> You take turns doing one ritual each, until you’ve both used three.</li>
<li><b>The Toll.</b> Every sin nobody fought over gets a <b>pip</b>. Each familiar loses a binding, and one with no binding to lose goes back to its deck. The other player goes first tomorrow.</li></ol>
<h2>The eight rituals</h2>
<ul><li><b>Chalk a circle.</b> It’s free, and you can use it straight away.</li>
<li><b>Use a circle.</b> Summon a familiar of its kind onto an empty haunt. Each circle works once a day.</li>
<li><b>Send a wave.</b> Move any of your familiars from haunts into the arena, together.</li>
<li><b>Declare a clash</b> with standing familiars in your arena.</li>
<li><b>Set a ward</b> face down on a haunt. Each haunt holds one.</li>
<li><b>Play a charm</b> on a familiar. Each familiar holds one.</li>
<li><b>Draw</b> a card.</li>
<li><b>Brood.</b> Take a card from your Grudge into your hand, then put another one from it on the bottom of your spell deck.</li></ul>
<h2>Paying</h2>
<ul><li><b>Seethe</b> pays for familiars and charms. For each symbol, put a card from your hand into your <b>Grudge</b>, the face-up pile beside your deck.</li>
<li><b>Bury</b> pays for hexes and wards. Put that many cards from your Grudge on the bottom of your spell deck.</li>
<li><b>A pip</b> pays for 1 of either. It can be a binding too. You can keep pips all game.</li></ul>
<p>So the cards you Seethe for a familiar are the ones that pay for your hexes later.</p>
<h2>Home schools</h2>
<p>Every deck has two home schools. A card costs 1 more for each school symbol on it that isn’t one of yours. A dashed ring belongs to no school, so it never costs more.</p>
<p>Say your homes are Kindling and Oathbinding. The Landlord shows two Leeching symbols and a dashed ring. The Leeching ones cost 2 each and the ring costs 1, so you pay 5.</p>
<h2>A clash, step by step</h2>
<ol><li><b>Declare.</b> Pick standing familiars in your arena and a sin that’s face up. Take any pips on it now. They’re yours, win or lose. Then the sin turns over, and nobody can pick it again today.</li>
<li><b>Block.</b> The defender picks from their standing arena familiars. All, some or none.</li>
<li><b>Fight.</b> Starting with the defender, take turns casting a hex, flipping a ward (defender only) or passing. Two passes in a row end it.</li>
<li><b>Finish.</b> Everyone in the clash rests. More Power wins, and the loser takes a prize card into their hand. If the attack won, the attacker moves the tracker and takes the sin’s reward.</li></ol>
<p>A <b>tie</b> costs nobody anything. The sin turns face up again with a pip on it.</p>
<h2>What each sin pays</h2><!--sins-->
<h2>Wards and charms</h2>
<ul class="pics"><li>{{The Small Print}}<span><b>A ward</b> is a surprise for when you’re attacked. It’s free to set, and you Bury its cost when you flip it. It works in any clash you’re defending, even if nobody blocks. Your rival can see you have one, but not which.</span></li>
<li>{{Promise Ring}}<span><b>A charm</b> changes a familiar’s Power, and most do something else too. It stays on until that familiar goes back to its deck.</span></li></ul>
<h2>Company</h2>
<p>Some familiars have the word <b>Company</b>. If one was in the clash with another of yours, it stays standing after, win or lose. Anything printed after the word counts too.</p>
<h2>Focused and unfocused</h2>
<p>These are the two sides of one token. <b>Focused</b> is +2 Power. <b>Unfocused</b> is −2, but never below 0. The token stays until the familiar goes back to its deck.</p>` },
{ id: 'advanced', name: 'Advanced', line: 'Focus, timing, odd questions and building a deck.', html: `
<h2>When focused</h2>
<p>Every familiar has a <b>When focused</b> line. It happens once, each time that familiar becomes focused. Five have their own, and the rest go by kind:</p>
<ul class="pics"><li>{{Beast Circle}}<span><b>Beast.</b> You may move it into the arena.</span></li>
<li>{{Shade Circle}}<span><b>Shade.</b> Move a rival arena familiar that isn’t in the clash to one of their empty haunts.</span></li>
<li>{{Golem Circle}}<span><b>Golem.</b> It gets the top card of your spell deck as a binding.</span></li>
<li>{{Devil Circle}}<span><b>Devil.</b> Rest a rival arena familiar.</span></li></ul>
<ul><li><b>The two sides cancel.</b> Focus an unfocused familiar and its token comes off. It isn’t focused yet, so its line doesn’t happen. It works the same the other way around.</li>
<li><b>A familiar never holds two tokens.</b> Focusing one that’s already focused does nothing.</li>
<li><b>Two circles of a kind</b> make that kind arrive focused, even if one of the circles is resting. In this version, its When summoned line goes first and its When focused line goes second.</li></ul>
<h2>What your haunts pay</h2>
<p>At the Wake, if you have a familiar there. You each get three of these at random.</p><!--haunts-->
<h2>Timing in a clash</h2>
<ul><li><b>A familiar made to rest in the middle of a clash</b> keeps fighting. If it’s moved to a haunt, it’s out.</li>
<li><b>You can defend with nobody.</b> You can still cast hexes and flip wards.</li>
<li><b>A failed attack counts as a loss.</b> The attacker takes a prize card, and keeps the pips.</li>
<li><b>Passing doesn’t lock you out.</b> If your rival casts something after you pass, you get another go.</li>
<li><b>The attacker’s reward comes first.</b> Then anything that happens when the clash ends or when a side wins, attacker’s side first.</li></ul>
<h2>If it comes up</h2>
<ul><li><b>Can I summon, send and clash with the same familiar in one day?</b> Yes. That’s all three rituals.</li>
<li><b>Can a familiar go back from the arena to a haunt?</b> Only when a card or Lust moves it.</li>
<li><b>Does a ward only guard its own haunt?</b> No. Flip any of your wards when you’re attacked.</li>
<li><b>Does a familiar’s school have to match the sin?</b> No. Schools and sins have nothing to do with each other.</li>
<li><b>I took my last prize card. Have I lost?</b> Not yet. You lose the next time you have to take one.</li>
<li><b>My spell deck ran out.</b> Your discard pile gets shuffled into a new one.</li></ul>
<h2>Things to think about</h2>
<ul><li><b>Declaring rests your fighters.</b> Look at who’s left to block before you send everybody.</li>
<li><b>Watch the sins nobody wants.</b> They gain a pip every night, and you take the pips by declaring, even if you lose.</li>
<li><b>Your Grudge is your hex money.</b> Summoning fills it and hexes empty it. Your rival can see it, so they know what you can afford.</li>
<li><b>Losing a clash gives you a card.</b> You can lose a few on purpose. Count your prize cards first.</li>
<li><b>Haunt or arena?</b> A familiar on a haunt gets paid at the Wake. One in the arena can fight.</li></ul>
<h2>Building a deck</h2>
<ul><li>Pick two home schools, then use cards from any school you like.</li>
<li>40 spells: up to 4 of each circle and 2 of anything else.</li>
<li>12 familiars, one of each.</li>
<li>Check your circles match your familiars. A Golem is no use without a Golem Circle.</li></ul>
<h2>Playing a person online</h2>
<p>A coin decides who goes first, and the one who joined calls it. Your hand, wards and deck stay on your own computer until the game’s over. Then both decks open, and each side checks that every card was real.</p>` },
];
