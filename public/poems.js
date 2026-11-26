/*
 * verse — poem collection
 *
 * Every poem here is in the public domain. Translations marked "verse" are
 * original English renderings written for this app.
 *
 * Language mix: roughly half English, a good share of Hindi, and the rest from
 * around the world. It's a guide, not a rule (see CLAUDE.md).
 *
 * This file is loaded by the browser (as window.POEMS) and by the server
 * (via require) so the server can check that a rated poem id exists.
 * Poems added by users live in the database, not here.
 *
 * Schema:
 *   id            unique slug — never rename, ratings are stored under it
 *   title, poet, year (string; may be a century)
 *   lang          code from LANGS in shared.js
 *   themes        keys from THEMES in shared.js
 *   text          original text, lines separated by \n, stanzas by a blank line
 *   translit      optional romanisation of the original
 *   translation   English translation (required for every non-English poem except Hindi, where it is a bonus)
 *   translator    who made the translation
 *   note          optional, e.g. "excerpt"
 */
const VERSE_POEMS = [

  /* ───────────────────────────── ENGLISH (30) ───────────────────────────── */

  {
    id: "frost-road-not-taken", title: "The Road Not Taken", poet: "Robert Frost", year: "1916",
    lang: "en", themes: ["life", "nature", "solitude"],
    text: `Two roads diverged in a yellow wood,
And sorry I could not travel both
And be one traveler, long I stood
And looked down one as far as I could
To where it bent in the undergrowth;

Then took the other, as just as fair,
And having perhaps the better claim,
Because it was grassy and wanted wear;
Though as for that the passing there
Had worn them really about the same,

And both that morning equally lay
In leaves no step had trodden black.
Oh, I kept the first for another day!
Yet knowing how way leads on to way,
I doubted if I should ever come back.

I shall be telling this with a sigh
Somewhere ages and ages hence:
Two roads diverged in a wood, and I—
I took the one less traveled by,
And that has made all the difference.`
  },
  {
    id: "frost-stopping-by-woods", title: "Stopping by Woods on a Snowy Evening", poet: "Robert Frost", year: "1923",
    lang: "en", themes: ["nature", "solitude", "mortality"],
    text: `Whose woods these are I think I know.
His house is in the village though;
He will not see me stopping here
To watch his woods fill up with snow.

My little horse must think it queer
To stop without a farmhouse near
Between the woods and frozen lake
The darkest evening of the year.

He gives his harness bells a shake
To ask if there is some mistake.
The only other sound's the sweep
Of easy wind and downy flake.

The woods are lovely, dark and deep,
But I have promises to keep,
And miles to go before I sleep,
And miles to go before I sleep.`
  },
  {
    id: "frost-nothing-gold", title: "Nothing Gold Can Stay", poet: "Robert Frost", year: "1923",
    lang: "en", themes: ["nature", "mortality"],
    text: `Nature's first green is gold,
Her hardest hue to hold.
Her early leaf's a flower;
But only so an hour.
Then leaf subsides to leaf.
So Eden sank to grief,
So dawn goes down to day.
Nothing gold can stay.`
  },
  {
    id: "frost-fire-and-ice", title: "Fire and Ice", poet: "Robert Frost", year: "1920",
    lang: "en", themes: ["mortality", "love"],
    text: `Some say the world will end in fire,
Some say in ice.
From what I've tasted of desire
I hold with those who favor fire.
But if it had to perish twice,
I think I know enough of hate
To say that for destruction ice
Is also great
And would suffice.`
  },
  {
    id: "dickinson-hope", title: "“Hope” is the thing with feathers", poet: "Emily Dickinson", year: "1891",
    lang: "en", themes: ["hope", "courage"],
    text: `"Hope" is the thing with feathers -
That perches in the soul -
And sings the tune without the words -
And never stops - at all -

And sweetest - in the Gale - is heard -
And sore must be the storm -
That could abash the little Bird
That kept so many warm -

I've heard it in the chillest land -
And on the strangest Sea -
Yet - never - in Extremity,
It asked a crumb - of me.`
  },
  {
    id: "dickinson-because-death", title: "Because I could not stop for Death", poet: "Emily Dickinson", year: "1890",
    lang: "en", themes: ["mortality", "devotion"],
    text: `Because I could not stop for Death –
He kindly stopped for me –
The Carriage held but just Ourselves –
And Immortality.

We slowly drove – He knew no haste
And I had put away
My labor and my leisure too,
For His Civility –

We passed the School, where Children strove
At Recess – in the Ring –
We passed the Fields of Gazing Grain –
We passed the Setting Sun –

Or rather – He passed Us –
The Dews drew quivering and Chill –
For only Gossamer, my Gown –
My Tippet – only Tulle –

We paused before a House that seemed
A Swelling of the Ground –
The Roof was scarcely visible –
The Cornice – in the Ground –

Since then – 'tis Centuries – and yet
Feels shorter than the Day
I first surmised the Horses' Heads
Were toward Eternity –`
  },
  {
    id: "dickinson-nobody", title: "I'm Nobody! Who are you?", poet: "Emily Dickinson", year: "1891",
    lang: "en", themes: ["solitude", "joy"],
    text: `I'm Nobody! Who are you?
Are you – Nobody – too?
Then there's a pair of us!
Don't tell! they'd advertise – you know!

How dreary – to be – Somebody!
How public – like a Frog –
To tell one's name – the livelong June –
To an admiring Bog!`
  },
  {
    id: "whitman-spider", title: "A Noiseless Patient Spider", poet: "Walt Whitman", year: "1868",
    lang: "en", themes: ["solitude", "longing", "devotion"],
    text: `A noiseless patient spider,
I mark'd where on a little promontory it stood isolated,
Mark'd how to explore the vacant vast surrounding,
It launch'd forth filament, filament, filament, out of itself,
Ever unreeling them, ever tirelessly speeding them.

And you O my soul where you stand,
Surrounded, detached, in measureless oceans of space,
Ceaselessly musing, venturing, throwing, seeking the spheres to connect them,
Till the bridge you will need be form'd, till the ductile anchor hold,
Till the gossamer thread you fling catch somewhere, O my soul.`
  },
  {
    id: "keats-bright-star", title: "Bright Star", poet: "John Keats", year: "1838",
    lang: "en", themes: ["love", "longing", "nature"],
    text: `Bright star, would I were stedfast as thou art—
Not in lone splendour hung aloft the night
And watching, with eternal lids apart,
Like nature's patient, sleepless Eremite,
The moving waters at their priestlike task
Of pure ablution round earth's human shores,
Or gazing on the new soft-fallen mask
Of snow upon the mountains and the moors—
No—yet still stedfast, still unchangeable,
Pillow'd upon my fair love's ripening breast,
To feel for ever its soft fall and swell,
Awake for ever in a sweet unrest,
Still, still to hear her tender-taken breath,
And so live ever—or else swoon to death.`
  },
  {
    id: "shelley-ozymandias", title: "Ozymandias", poet: "Percy Bysshe Shelley", year: "1818",
    lang: "en", themes: ["mortality", "wisdom"],
    text: `I met a traveller from an antique land,
Who said—"Two vast and trunkless legs of stone
Stand in the desert. . . . Near them, on the sand,
Half sunk a shattered visage lies, whose frown,
And wrinkled lip, and sneer of cold command,
Tell that its sculptor well those passions read
Which yet survive, stamped on these lifeless things,
The hand that mocked them, and the heart that fed;
And on the pedestal, these words appear:
My name is Ozymandias, King of Kings;
Look on my Works, ye Mighty, and despair!
Nothing beside remains. Round the decay
Of that colossal Wreck, boundless and bare
The lone and level sands stretch far away."`
  },
  {
    id: "blake-tyger", title: "The Tyger", poet: "William Blake", year: "1794",
    lang: "en", themes: ["nature", "devotion"],
    text: `Tyger Tyger, burning bright,
In the forests of the night;
What immortal hand or eye,
Could frame thy fearful symmetry?

In what distant deeps or skies.
Burnt the fire of thine eyes?
On what wings dare he aspire?
What the hand, dare seize the fire?

And what shoulder, & what art,
Could twist the sinews of thy heart?
And when thy heart began to beat,
What dread hand? & what dread feet?

What the hammer? what the chain,
In what furnace was thy brain?
What the anvil? what dread grasp,
Dare its deadly terrors clasp!

When the stars threw down their spears
And water'd heaven with their tears:
Did he smile his work to see?
Did he who made the Lamb make thee?

Tyger Tyger burning bright,
In the forests of the night:
What immortal hand or eye,
Dare frame thy fearful symmetry?`
  },
  {
    id: "wordsworth-daffodils", title: "I Wandered Lonely as a Cloud", poet: "William Wordsworth", year: "1807",
    lang: "en", themes: ["nature", "joy", "solitude"],
    text: `I wandered lonely as a cloud
That floats on high o'er vales and hills,
When all at once I saw a crowd,
A host, of golden daffodils;
Beside the lake, beneath the trees,
Fluttering and dancing in the breeze.

Continuous as the stars that shine
And twinkle on the milky way,
They stretched in never-ending line
Along the margin of a bay:
Ten thousand saw I at a glance,
Tossing their heads in sprightly dance.

The waves beside them danced; but they
Out-did the sparkling waves in glee:
A poet could not but be gay,
In such a jocund company:
I gazed—and gazed—but little thought
What wealth the show to me had brought:

For oft, when on my couch I lie
In vacant or in pensive mood,
They flash upon that inward eye
Which is the bliss of solitude;
And then my heart with pleasure fills,
And dances with the daffodils.`
  },
  {
    id: "yeats-cloths-of-heaven", title: "He Wishes for the Cloths of Heaven", poet: "W. B. Yeats", year: "1899",
    lang: "en", themes: ["love", "longing"],
    text: `Had I the heavens' embroidered cloths,
Enwrought with golden and silver light,
The blue and the dim and the dark cloths
Of night and light and the half light,
I would spread the cloths under your feet:
But I, being poor, have only my dreams;
I have spread my dreams under your feet;
Tread softly because you tread on my dreams.`
  },
  {
    id: "yeats-innisfree", title: "The Lake Isle of Innisfree", poet: "W. B. Yeats", year: "1890",
    lang: "en", themes: ["nature", "longing", "solitude"],
    text: `I will arise and go now, and go to Innisfree,
And a small cabin build there, of clay and wattles made;
Nine bean-rows will I have there, a hive for the honey-bee,
And live alone in the bee-loud glade.

And I shall have some peace there, for peace comes dropping slow,
Dropping from the veils of the morning to where the cricket sings;
There midnight's all a glimmer, and noon a purple glow,
And evening full of the linnet's wings.

I will arise and go now, for always night and day
I hear lake water lapping with low sounds by the shore;
While I stand on the roadway, or on the pavements grey,
I hear it in the deep heart's core.`
  },
  {
    id: "rossetti-remember", title: "Remember", poet: "Christina Rossetti", year: "1862",
    lang: "en", themes: ["love", "mortality"],
    text: `Remember me when I am gone away,
Gone far away into the silent land;
When you can no more hold me by the hand,
Nor I half turn to go yet turning stay.
Remember me when no more day by day
You tell me of our future that you planned:
Only remember me; you understand
It will be late to counsel then or pray.
Yet if you should forget me for a while
And afterwards remember, do not grieve:
For if the darkness and corruption leave
A vestige of the thoughts that once I had,
Better by far you should forget and smile
Than that you should remember and be sad.`
  },
  {
    id: "rossetti-wind", title: "Who Has Seen the Wind?", poet: "Christina Rossetti", year: "1872",
    lang: "en", themes: ["nature", "joy"],
    text: `Who has seen the wind?
Neither I nor you:
But when the leaves hang trembling,
The wind is passing through.

Who has seen the wind?
Neither you nor I:
But when the trees bow down their heads,
The wind is passing by.`
  },
  {
    id: "tennyson-crossing-the-bar", title: "Crossing the Bar", poet: "Alfred, Lord Tennyson", year: "1889",
    lang: "en", themes: ["mortality", "devotion", "hope"],
    text: `Sunset and evening star,
And one clear call for me!
And may there be no moaning of the bar,
When I put out to sea,

But such a tide as moving seems asleep,
Too full for sound and foam,
When that which drew from out the boundless deep
Turns again home.

Twilight and evening bell,
And after that the dark!
And may there be no sadness of farewell,
When I embark;

For tho' from out our bourne of Time and Place
The flood may bear me far,
I hope to see my Pilot face to face
When I have crost the bar.`
  },
  {
    id: "shakespeare-sonnet-18", title: "Sonnet 18", poet: "William Shakespeare", year: "1609",
    lang: "en", themes: ["love", "mortality"],
    text: `Shall I compare thee to a summer's day?
Thou art more lovely and more temperate:
Rough winds do shake the darling buds of May,
And summer's lease hath all too short a date;
Sometime too hot the eye of heaven shines,
And often is his gold complexion dimm'd;
And every fair from fair sometime declines,
By chance or nature's changing course untrimm'd;
But thy eternal summer shall not fade,
Nor lose possession of that fair thou ow'st;
Nor shall Death brag thou wander'st in his shade,
When in eternal lines to time thou grow'st:
So long as men can breathe or eyes can see,
So long lives this, and this gives life to thee.`
  },
  {
    id: "shakespeare-sonnet-116", title: "Sonnet 116", poet: "William Shakespeare", year: "1609",
    lang: "en", themes: ["love"],
    text: `Let me not to the marriage of true minds
Admit impediments. Love is not love
Which alters when it alteration finds,
Or bends with the remover to remove.
O no! it is an ever-fixed mark
That looks on tempests and is never shaken;
It is the star to every wand'ring bark,
Whose worth's unknown, although his height be taken.
Love's not Time's fool, though rosy lips and cheeks
Within his bending sickle's compass come;
Love alters not with his brief hours and weeks,
But bears it out even to the edge of doom.
If this be error and upon me prov'd,
I never writ, nor no man ever lov'd.`
  },
  {
    id: "byron-she-walks", title: "She Walks in Beauty", poet: "Lord Byron", year: "1815",
    lang: "en", themes: ["love", "joy"],
    text: `She walks in beauty, like the night
Of cloudless climes and starry skies;
And all that's best of dark and bright
Meet in her aspect and her eyes;
Thus mellowed to that tender light
Which heaven to gaudy day denies.

One shade the more, one ray the less,
Had half impaired the nameless grace
Which waves in every raven tress,
Or softly lightens o'er her face;
Where thoughts serenely sweet express,
How pure, how dear their dwelling-place.

And on that cheek, and o'er that brow,
So soft, so calm, yet eloquent,
The smiles that win, the tints that glow,
But tell of days in goodness spent,
A mind at peace with all below,
A heart whose love is innocent!`
  },
  {
    id: "burns-red-rose", title: "A Red, Red Rose", poet: "Robert Burns", year: "1794",
    lang: "en", themes: ["love", "longing"],
    text: `O my Luve is like a red, red rose
That's newly sprung in June;
O my Luve is like the melody
That's sweetly play'd in tune.

So fair art thou, my bonnie lass,
So deep in luve am I;
And I will luve thee still, my dear,
Till a' the seas gang dry.

Till a' the seas gang dry, my dear,
And the rocks melt wi' the sun;
I will love thee still, my dear,
While the sands o' life shall run.

And fare thee weel, my only luve!
And fare thee weel awhile!
And I will come again, my luve,
Though it were ten thousand mile.`
  },
  {
    id: "henley-invictus", title: "Invictus", poet: "William Ernest Henley", year: "1888",
    lang: "en", themes: ["courage", "hope"],
    text: `Out of the night that covers me,
Black as the pit from pole to pole,
I thank whatever gods may be
For my unconquerable soul.

In the fell clutch of circumstance
I have not winced nor cried aloud.
Under the bludgeonings of chance
My head is bloody, but unbowed.

Beyond this place of wrath and tears
Looms but the Horror of the shade,
And yet the menace of the years
Finds and shall find me unafraid.

It matters not how strait the gate,
How charged with punishments the scroll,
I am the master of my fate,
I am the captain of my soul.`
  },
  {
    id: "browning-sonnet-43", title: "How Do I Love Thee? (Sonnet 43)", poet: "Elizabeth Barrett Browning", year: "1850",
    lang: "en", themes: ["love", "devotion"],
    text: `How do I love thee? Let me count the ways.
I love thee to the depth and breadth and height
My soul can reach, when feeling out of sight
For the ends of being and ideal grace.
I love thee to the level of every day's
Most quiet need, by sun and candle-light.
I love thee freely, as men strive for right.
I love thee purely, as they turn from praise.
I love thee with the passion put to use
In my old griefs, and with my childhood's faith.
I love thee with a love I seemed to lose
With my lost saints. I love thee with the breath,
Smiles, tears, of all my life; and, if God choose,
I shall but love thee better after death.`
  },
  {
    id: "bronte-fall-leaves", title: "Fall, Leaves, Fall", poet: "Emily Brontë", year: "1846",
    lang: "en", themes: ["nature", "solitude", "joy"],
    text: `Fall, leaves, fall; die, flowers, away;
Lengthen night and shorten day;
Every leaf speaks bliss to me
Fluttering from the autumn tree.
I shall smile when wreaths of snow
Blossom where the rose should grow;
I shall sing when night's decay
Ushers in a drearier day.`
  },
  {
    id: "donne-death-be-not-proud", title: "Death, Be Not Proud (Holy Sonnet 10)", poet: "John Donne", year: "1633",
    lang: "en", themes: ["mortality", "devotion", "courage"],
    text: `Death, be not proud, though some have called thee
Mighty and dreadful, for thou art not so;
For those whom thou think'st thou dost overthrow
Die not, poor Death, nor yet canst thou kill me.
From rest and sleep, which but thy pictures be,
Much pleasure; then from thee much more must flow,
And soonest our best men with thee do go,
Rest of their bones, and soul's delivery.
Thou art slave to fate, chance, kings, and desperate men,
And dost with poison, war, and sickness dwell,
And poppy or charms can make us sleep as well
And better than thy stroke; why swell'st thou then?
One short sleep past, we wake eternally
And death shall be no more; Death, thou shalt die.`
  },
  {
    id: "herrick-rosebuds", title: "To the Virgins, to Make Much of Time", poet: "Robert Herrick", year: "1648",
    lang: "en", themes: ["life", "mortality", "joy"],
    text: `Gather ye rosebuds while ye may,
Old Time is still a-flying;
And this same flower that smiles today
Tomorrow will be dying.

The glorious lamp of heaven, the sun,
The higher he's a-getting,
The sooner will his race be run,
And nearer he's to setting.

That age is best which is the first,
When youth and blood are warmer;
But being spent, the worse, and worst
Times still succeed the former.

Then be not coy, but use your time,
And while ye may, go marry;
For having lost but once your prime,
You may forever tarry.`
  },
  {
    id: "hopkins-pied-beauty", title: "Pied Beauty", poet: "Gerard Manley Hopkins", year: "1877",
    lang: "en", themes: ["nature", "devotion", "joy"],
    text: `Glory be to God for dappled things –
For skies of couple-colour as a brinded cow;
For rose-moles all in stipple upon trout that swim;
Fresh-firecoal chestnut-falls; finches' wings;
Landscape plotted and pieced – fold, fallow, and plough;
And áll trádes, their gear and tackle and trim.

All things counter, original, spare, strange;
Whatever is fickle, freckled (who knows how?)
With swift, slow; sweet, sour; adazzle, dim;
He fathers-forth whose beauty is past change:
Praise him.`
  },
  {
    id: "teasdale-soft-rains", title: "There Will Come Soft Rains", poet: "Sara Teasdale", year: "1918",
    lang: "en", themes: ["nature", "mortality", "hope"],
    text: `There will come soft rains and the smell of the ground,
And swallows circling with their shimmering sound;

And frogs in the pools singing at night,
And wild plum trees in tremulous white;

Robins will wear their feathery fire,
Whistling their whims on a low fence-wire;

And not one will know of the war, not one
Will care at last when it is done.

Not one would mind, neither bird nor tree,
If mankind perished utterly;

And Spring herself, when she woke at dawn
Would scarcely know that we were gone.`
  },
  {
    id: "stevenson-requiem", title: "Requiem", poet: "Robert Louis Stevenson", year: "1887",
    lang: "en", themes: ["mortality", "joy", "longing"],
    text: `Under the wide and starry sky,
Dig the grave and let me lie.
Glad did I live and gladly die,
And I laid me down with a will.

This be the verse you grave for me:
Here he lies where he longed to be;
Home is the sailor, home from sea,
And the hunter home from the hill.`
  },
  {
    id: "hughes-dreams", title: "Dreams", poet: "Langston Hughes", year: "1923",
    lang: "en", themes: ["hope", "life"],
    text: `Hold fast to dreams
For if dreams die
Life is a broken-winged bird
That cannot fly.

Hold fast to dreams
For when dreams go
Life is a barren field
Frozen with snow.`
  },
  {
    id: "whitman-o-captain", title: "O Captain! My Captain!", poet: "Walt Whitman", year: "1865",
    lang: "en", themes: ["mortality", "courage", "longing"],
    text: `O Captain! my Captain! our fearful trip is done,
The ship has weather'd every rack, the prize we sought is won,
The port is near, the bells I hear, the people all exulting,
While follow eyes the steady keel, the vessel grim and daring;
But O heart! heart! heart!
O the bleeding drops of red,
Where on the deck my Captain lies,
Fallen cold and dead.

O Captain! my Captain! rise up and hear the bells;
Rise up—for you the flag is flung—for you the bugle trills,
For you bouquets and ribbon'd wreaths—for you the shores a-crowding,
For you they call, the swaying mass, their eager faces turning;
Here Captain! dear father!
This arm beneath your head!
It is some dream that on the deck,
You've fallen cold and dead.

My Captain does not answer, his lips are pale and still,
My father does not feel my arm, he has no pulse nor will,
The ship is anchor'd safe and sound, its voyage closed and done,
From fearful trip the victor ship comes in with object won;
Exult O shores, and ring O bells!
But I with mournful tread,
Walk the deck my Captain lies,
Fallen cold and dead.`
  },
  {
    id: "kipling-if", title: "If—", poet: "Rudyard Kipling", year: "1910",
    lang: "en", themes: ["courage", "wisdom", "life"],
    text: `If you can keep your head when all about you
    Are losing theirs and blaming it on you,
If you can trust yourself when all men doubt you,
    But make allowance for their doubting too;
If you can wait and not be tired by waiting,
    Or being lied about, don't deal in lies,
Or being hated, don't give way to hating,
    And yet don't look too good, nor talk too wise:

If you can dream—and not make dreams your master;
    If you can think—and not make thoughts your aim;
If you can meet with Triumph and Disaster
    And treat those two impostors just the same;
If you can bear to hear the truth you've spoken
    Twisted by knaves to make a trap for fools,
Or watch the things you gave your life to, broken,
    And stoop and build 'em up with worn-out tools:

If you can make one heap of all your winnings
    And risk it on one turn of pitch-and-toss,
And lose, and start again at your beginnings
    And never breathe a word about your loss;
If you can force your heart and nerve and sinew
    To serve your turn long after they are gone,
And so hold on when there is nothing in you
    Except the Will which says to them: 'Hold on!'

If you can talk with crowds and keep your virtue,
    Or walk with Kings—nor lose the common touch,
If neither foes nor loving friends can hurt you,
    If all men count with you, but none too much;
If you can fill the unforgiving minute
    With sixty seconds' worth of distance run,
Yours is the Earth and everything that's in it,
    And—which is more—you'll be a Man, my son!`
  },
  {
    id: "dunbar-sympathy", title: "Sympathy", poet: "Paul Laurence Dunbar", year: "1899",
    lang: "en", themes: ["courage", "longing"],
    text: `I know what the caged bird feels, alas!
When the sun is bright on the upland slopes;
When the wind stirs soft through the springing grass,
And the river flows like a stream of glass;
When the first bird sings and the first bud opes,
And the faint perfume from its chalice steals—
I know what the caged bird feels!

I know why the caged bird beats his wing
Till its blood is red on the cruel bars;
For he must fly back to his perch and cling
When he fain would be on the bough a-swing;
And a pain still throbs in the old, old scars
And they pulse again with a keener sting—
I know why he beats his wing!

I know why the caged bird sings, ah me,
When his wing is bruised and his bosom sore,—
When he beats his bars and he would be free;
It is not a carol of joy or glee,
But a prayer that he sends from his heart's deep core,
But a plea, that upward to Heaven he flings—
I know why the caged bird sings!`
  },
  {
    id: "dunbar-we-wear-the-mask", title: "We Wear the Mask", poet: "Paul Laurence Dunbar", year: "1895",
    lang: "en", themes: ["courage", "solitude"],
    text: `We wear the mask that grins and lies,
It hides our cheeks and shades our eyes,—
This debt we pay to human guile;
With torn and bleeding hearts we smile,
And mouth with myriad subtleties.

Why should the world be over-wise,
In counting all our tears and sighs?
Nay, let them only see us, while
We wear the mask.

We smile, but, O great Christ, our cries
To thee from tortured souls arise.
We sing, but oh, the clay is vile
Beneath our feet, and long the mile;
But let the world dream otherwise,
We wear the mask!`
  },
  {
    id: "tennyson-ulysses", title: "Ulysses", poet: "Alfred, Lord Tennyson", year: "1842",
    lang: "en", themes: ["courage", "life", "mortality"], note: "excerpt — closing lines",
    text: `Come, my friends,
'Tis not too late to seek a newer world.
Push off, and sitting well in order smite
The sounding furrows; for my purpose holds
To sail beyond the sunset, and the baths
Of all the western stars, until I die.
It may be that the gulfs will wash us down:
It may be we shall touch the Happy Isles,
And see the great Achilles, whom we knew.
Tho' much is taken, much abides; and tho'
We are not now that strength which in old days
Moved earth and heaven, that which we are, we are;
One equal temper of heroic hearts,
Made weak by time and fate, but strong in will
To strive, to seek, to find, and not to yield.`
  },

  /* ───────────────────────────── HINDI (18) ───────────────────────────── */

  {
    id: "kabir-bura-jo-dekhan", title: "बुरा जो देखन मैं चला", poet: "Kabir", year: "15th c.",
    lang: "hi", themes: ["wisdom", "love"],
    text: `बुरा जो देखन मैं चला, बुरा न मिलिया कोय।
जो दिल खोजा आपना, मुझसे बुरा न कोय॥

पोथी पढ़ि पढ़ि जग मुआ, पंडित भया न कोय।
ढाई आखर प्रेम का, पढ़े सो पंडित होय॥`,
    translation: `I went out looking for the wicked, and found no one wicked;
when I searched my own heart, I found no one worse than me.

The world died reading book after book, and no one grew wise;
whoever reads the two and a half letters of "love" — they are the wise one.`,
    translator: "verse"
  },
  {
    id: "kabir-kal-kare-so-aaj", title: "काल करे सो आज कर", poet: "Kabir", year: "15th c.",
    lang: "hi", themes: ["life", "wisdom"],
    text: `काल करे सो आज कर, आज करे सो अब।
पल में परलय होएगी, बहुरि करेगा कब॥

धीरे-धीरे रे मना, धीरे सब कुछ होय।
माली सींचे सौ घड़ा, ऋतु आए फल होय॥`,
    translation: `What you would do tomorrow, do today; what you would do today, do now.
In a moment the world may end — when, then, will you do it?

Slowly, slowly, O mind — everything comes slowly.
The gardener may pour a hundred pots of water; the fruit comes only in its season.`,
    translator: "verse"
  },
  {
    id: "kabir-moko-kahan", title: "मोको कहाँ ढूँढे रे बंदे", poet: "Kabir", year: "15th c.",
    lang: "hi", themes: ["devotion"],
    text: `मोको कहाँ ढूँढे रे बंदे, मैं तो तेरे पास में।
ना मैं देवल ना मैं मस्जिद, ना काबे कैलास में।
ना तो कौनो क्रिया-कर्म में, नहीं योग बैराग में।
खोजी होय तो तुरतै मिलिहौं, पल भर की तालास में।
कहैं कबीर सुनो भाई साधो, सब स्वाँसों की स्वाँस में॥`,
    translation: `Where are you searching for me, friend? I am right beside you.
Not in the temple, not in the mosque, not in the Kaaba nor on Kailash;
not in rites and ceremonies, not in yoga or renunciation.
If you truly seek, you will find me at once — in a moment's search.
Says Kabir: listen, seeker — I am the breath within every breath.`,
    translator: "verse"
  },
  {
    id: "kabir-maati-kahe", title: "माटी कहे कुम्हार से", poet: "Kabir", year: "15th c.",
    lang: "hi", themes: ["mortality", "wisdom"],
    text: `माटी कहे कुम्हार से, तू क्या रौंदे मोय।
इक दिन ऐसा आएगा, मैं रौंदूँगी तोय॥

पानी केरा बुदबुदा, अस मानुस की जात।
देखत ही छिप जाएगा, ज्यों तारा परभात॥`,
    translation: `The clay says to the potter: why do you trample me?
A day will come when I will trample you.

Like a bubble on the water is the race of man:
gone even as you watch, like a star at dawn.`,
    translator: "verse"
  },
  {
    id: "kabir-jaise-til-mein-tel", title: "जैसे तिल में तेल है", poet: "Kabir", year: "15th c.",
    lang: "hi", themes: ["devotion", "wisdom"],
    text: `साईं इतना दीजिए, जा मे कुटुम समाय।
मैं भी भूखा न रहूँ, साधु न भूखा जाय॥

जैसे तिल में तेल है, ज्यों चकमक में आग।
तेरा साईं तुझ में है, तू जाग सके तो जाग॥`,
    translation: `Lord, give me only this much — enough for my household to live on,
so that I do not go hungry, and no wandering saint leaves my door hungry.

As oil is in the sesame seed, as fire is in the flint,
so your Lord is within you — wake, if you can wake.`,
    translator: "verse"
  },
  {
    id: "mirabai-payo-ji", title: "पायो जी मैंने राम रतन धन पायो", poet: "Mirabai", year: "16th c.",
    lang: "hi", themes: ["devotion", "joy"],
    text: `पायो जी मैंने राम रतन धन पायो।
वस्तु अमोलक दी मेरे सतगुरु, किरपा कर अपनायो॥
जनम-जनम की पूँजी पाई, जग में सभी खोवायो।
खरच न खूटै, चोर न लूटै, दिन-दिन बढ़त सवायो॥
सत की नाव खेवटिया सतगुरु, भवसागर तर आयो।
'मीरा' के प्रभु गिरिधर नागर, हरख-हरख जस गायो॥`,
    translation: `I have found it — I have found the jewel-wealth of Ram's name.
My true guru gave me this priceless thing, and in his grace made me his own.
I found the savings of a thousand lifetimes, and let the world's goods go.
Spending cannot use it up, thieves cannot steal it; day by day it grows.
In the boat of truth, with the guru at the oars, I have crossed the sea of being.
Mira's Lord is Giridhar Nagar — joyfully, joyfully she sings his praise.`,
    translator: "verse"
  },
  {
    id: "mirabai-mere-to-giridhar", title: "मेरे तो गिरधर गोपाल", poet: "Mirabai", year: "16th c.",
    lang: "hi", themes: ["love", "devotion", "courage"],
    text: `मेरे तो गिरधर गोपाल, दूसरो न कोई।
जाके सिर मोर मुकुट, मेरो पति सोई॥
छाँड़ि दई कुल की कानि, कहा करिहै कोई।
संतन ढिग बैठि-बैठि, लोक-लाज खोई॥
अँसुवन जल सींचि-सींचि, प्रेम-बेलि बोई।
अब तो बेल फैल गई, आनँद-फल होई॥`,
    translation: `For me there is Giridhar Gopal, and no one else.
He who wears the peacock-feather crown — he alone is my husband.
I have cast off my family's honour; what can anyone do to me?
Sitting again and again among the saints, I have lost the world's shame.
Watering it again and again with tears, I sowed the vine of love;
now the vine has spread, and bears the fruit of bliss.`,
    translator: "verse"
  },
  {
    id: "surdas-maiya-mori", title: "मैया मोरी मैं नहिं माखन खायो", poet: "Surdas", year: "16th c.",
    lang: "hi", themes: ["joy", "devotion"], note: "excerpt",
    text: `मैया मोरी मैं नहिं माखन खायो।
भोर भयो गैयन के पाछे, मधुबन मोहिं पठायो।
चार पहर बंसीबट भटक्यो, साँझ परे घर आयो॥
मैं बालक बहियन को छोटो, छींको केहि बिधि पायो।
ग्वाल बाल सब बैर परे हैं, बरबस मुख लपटायो॥`,
    translation: `Mother, I did not eat the butter!
At dawn you sent me off behind the cows to the Madhuban woods;
four watches I wandered by the banyan, and came home only at dusk.
I'm just a boy with little arms — how could I reach the hanging pot?
The cowherd boys are all against me; they smeared it on my face by force.`,
    translator: "verse"
  },
  {
    id: "surdas-nisidin-barsat", title: "निसिदिन बरसत नैन हमारे", poet: "Surdas", year: "16th c.",
    lang: "hi", themes: ["longing", "love"],
    text: `निसिदिन बरसत नैन हमारे।
सदा रहत पावस ऋतु हम पर, जब तें स्याम सिधारे॥
अंजन थिर न रहत अँखियन में, कर कपोल भए कारे।
कंचुकि-पट सूखत नहिं कबहूँ, उर बिच बहत पनारे॥
आँसू सलिल भए पग थाके, बहे जात सित तारे।
'सूरदास' अब डूबत है ब्रज, काहे न लेत उबारे॥`,
    translation: `Night and day my eyes pour down rain.
The monsoon never leaves us now, since Shyam went away.
The kohl will not stay in my eyes; my hands and cheeks are stained dark.
My bodice never dries; streams run down across my breast.
My tears have become a flood, my feet are weary, the bright stars of my eyes drift away.
Says Surdas: all of Braj is drowning now — why don't you come and save it?`,
    translator: "verse"
  },
  {
    id: "rahim-dhaga-prem-ka", title: "रहिमन धागा प्रेम का", poet: "Rahim", year: "16th c.",
    lang: "hi", themes: ["love", "wisdom"],
    text: `रहिमन धागा प्रेम का, मत तोड़ो चटकाय।
टूटे से फिर ना मिले, मिले गाँठ परि जाय॥

रहिमन देखि बड़ेन को, लघु न दीजिए डारि।
जहाँ काम आवे सुई, कहा करे तरवारि॥`,
    translation: `Rahim says: do not snap the thread of love with a sudden jerk.
Once broken it will not join again — and if it does, a knot remains.

Rahim says: when you see the great, do not throw away the small.
Where a needle is needed, what can a sword do?`,
    translator: "verse"
  },
  {
    id: "rahim-nij-man-ki-bitha", title: "रहिमन निज मन की बिथा", poet: "Rahim", year: "16th c.",
    lang: "hi", themes: ["solitude", "wisdom"],
    text: `रहिमन निज मन की बिथा, मन ही राखो गोय।
सुनि अठिलैहैं लोग सब, बाँटि न लैहै कोय॥

जो रहीम उत्तम प्रकृति, का करि सकत कुसंग।
चंदन विष व्यापत नहीं, लिपटे रहत भुजंग॥`,
    translation: `Rahim says: keep the ache of your heart hidden in your heart.
People who hear it will only make fun; no one will take a share of it.

Rahim says: if your nature is noble, what can bad company do?
Poison never seeps into sandalwood, though snakes stay coiled around it.`,
    translator: "verse"
  },
  {
    id: "tulsidas-meethe-bachan", title: "तुलसी मीठे बचन तें", poet: "Tulsidas", year: "16th c.",
    lang: "hi", themes: ["wisdom", "devotion"],
    text: `तुलसी मीठे बचन तें, सुख उपजत चहुँ ओर।
बसीकरन इक मंत्र है, परिहरु बचन कठोर॥

दया धर्म का मूल है, पाप मूल अभिमान।
तुलसी दया न छाँड़िए, जब लग घट में प्रान॥`,
    translation: `Tulsi says: from sweet words, happiness springs up all around.
This is the one spell that wins everyone over — give up harsh words.

Compassion is the root of righteousness; pride is the root of sin.
Tulsi says: never let go of compassion, as long as there is breath in the body.`,
    translator: "verse"
  },
  {
    id: "raskhan-manush-haun", title: "मानुष हौं तो वही रसखानि", poet: "Raskhan", year: "16th c.",
    lang: "hi", themes: ["devotion", "longing"],
    text: `मानुष हौं तो वही रसखानि, बसौं ब्रज गोकुल गाँव के ग्वारन।
जो पसु हौं तो कहा बस मेरो, चरौं नित नंद की धेनु मँझारन॥
पाहन हौं तो वही गिरि को, जो धर्यो कर छत्र पुरंदर धारन।
जो खग हौं तो बसेरो करौं मिलि कालिंदी कूल कदंब की डारन॥`,
    translation: `If I am born a man, let me be Raskhan, living among the cowherds of Gokul in Braj.
If a beast — what say would I have? — let me graze forever among Nanda's cows.
If a stone, let me be of that hill he lifted like an umbrella against Indra's rain.
If a bird, let me nest in the kadamb branches on the banks of the Kalindi.`,
    translator: "verse"
  },
  {
    id: "chauhan-jhansi-ki-rani", title: "झाँसी की रानी", poet: "Subhadra Kumari Chauhan", year: "1930",
    lang: "hi", themes: ["courage"], note: "excerpt — first stanza",
    text: `सिंहासन हिल उठे राजवंशों ने भृकुटी तानी थी,
बूढ़े भारत में भी आई फिर से नयी जवानी थी,
गुमी हुई आज़ादी की कीमत सबने पहचानी थी,
दूर फिरंगी को करने की सबने मन में ठानी थी।
चमक उठी सन सत्तावन में, वह तलवार पुरानी थी,
बुंदेले हरबोलों के मुँह हमने सुनी कहानी थी,
खूब लड़ी मर्दानी वह तो झाँसी वाली रानी थी॥`,
    translation: `Thrones shook; royal houses knit their brows in anger.
Into old India came a new youth once again;
everyone knew the worth of the freedom that was lost;
everyone resolved in their heart to drive the foreigner out.
In eighteen fifty-seven that old sword flashed again —
we heard the story from the mouths of the Bundela bards:
how bravely she fought, like a man — she was the Rani of Jhansi.`,
    translator: "verse"
  },
  {
    id: "prasad-himadri-tung", title: "हिमाद्रि तुंग शृंग से", poet: "Jaishankar Prasad", year: "1933",
    lang: "hi", themes: ["courage", "hope"],
    text: `हिमाद्रि तुंग शृंग से
प्रबुद्ध शुद्ध भारती—
स्वयंप्रभा समुज्ज्वला
स्वतंत्रता पुकारती—
'अमर्त्य वीर पुत्र हो, दृढ़-प्रतिज्ञ सोच लो,
प्रशस्त पुण्य पंथ है, बढ़े चलो, बढ़े चलो!'`,
    translation: `From the high peaks of the Himalaya,
awakened, pure, Bharati —
self-radiant, blazing bright —
Freedom calls out:
"You are immortal, heroic sons — think it through, with a firm vow:
the path is wide and holy — march on, march on!"`,
    translator: "verse"
  },
  {
    id: "nirala-todti-patthar", title: "वह तोड़ती पत्थर", poet: "Suryakant Tripathi 'Nirala'", year: "1937",
    lang: "hi", themes: ["life", "solitude"], note: "excerpt",
    text: `वह तोड़ती पत्थर;
देखा मैंने उसे इलाहाबाद के पथ पर—
वह तोड़ती पत्थर।

कोई न छायादार
पेड़ वह जिसके तले बैठी हुई स्वीकार;
श्याम तन, भर बँधा यौवन,
नत नयन, प्रिय-कर्म-रत मन,
गुरु हथौड़ा हाथ,
करती बार-बार प्रहार:—
सामने तरु-मालिका अट्टालिका, प्राकार।`,
    translation: `She breaks stones;
I saw her on a road in Allahabad —
she breaks stones.

No shady tree
under which she might sit, resigned;
dark-skinned, her youth bound tight,
eyes lowered, mind absorbed in her work,
a heavy hammer in her hands,
she strikes, and strikes again —
facing her: rows of trees, mansions, high walls.`,
    translator: "verse"
  },
  {
    id: "gupt-nar-ho-na-nirash", title: "नर हो, न निराश करो मन को", poet: "Maithili Sharan Gupt", year: "20th c.",
    lang: "hi", themes: ["hope", "courage", "life"], note: "excerpt",
    text: `नर हो, न निराश करो मन को
कुछ काम करो, कुछ काम करो
जग में रह कर कुछ नाम करो
यह जन्म हुआ किस अर्थ अहो
समझो जिसमें यह व्यर्थ न हो
कुछ तो उपयुक्त करो तन को
नर हो, न निराश करो मन को।`,
    translation: `You are human — do not let your heart lose hope.
Do something, do something;
while you live in this world, make something of your name.
For what purpose, ah, was this life given?
Understand it, so it is not wasted.
Put this body to some worthy use —
you are human — do not let your heart lose hope.`,
    translator: "verse"
  },
  {
    id: "bharatendu-nij-bhasha", title: "निज भाषा उन्नति अहै", poet: "Bharatendu Harishchandra", year: "1877",
    lang: "hi", themes: ["wisdom"],
    text: `निज भाषा उन्नति अहै, सब उन्नति को मूल।
बिन निज भाषा-ज्ञान के, मिटत न हिय को सूल॥`,
    translation: `The growth of one's own language is the root of all growth.
Without knowing one's own tongue, the ache in the heart does not go.`,
    translator: "verse"
  },
  {
    id: "bhushan-indra-jimi-jambh", title: "इंद्र जिमि जंभ पर", poet: "Bhushan", year: "17th c.",
    lang: "hi", themes: ["courage"],
    text: `इंद्र जिमि जंभ पर, बाड़व सुअंभ पर,
रावन सदंभ पर, रघुकुल राज है।
पौन बारिबाह पर, संभु रतिनाह पर,
ज्यों सहस्रबाह पर राम-द्विजराज है॥
दावा द्रुम दंड पर, चीता मृगझुंड पर,
'भूषन' बितुंड पर, जैसे मृगराज है।
तेज तम अंस पर, कान्ह जिमि कंस पर,
त्यों मलिच्छ बंस पर, सेर सिवराज है॥`,
    translation: `As Indra falls upon the demon Jambha, as the sea-fire upon the waters,
as the king of Raghu's line upon proud Ravana;
as the wind upon the rain-clouds, as Shiva upon the god of love,
as Parashurama upon thousand-armed Sahasrabahu;
as wildfire upon the forest trees, as the leopard upon a herd of deer,
as — says Bhushan — the lion upon the elephant;
as light upon the darkness, as Krishna upon Kansa —
so upon the invaders' line falls Shivaji, the lion.`,
    translator: "verse"
  },
  {
    id: "chauhan-veeron-ka-vasant", title: "वीरों का कैसा हो वसंत", poet: "Subhadra Kumari Chauhan", year: "1930s",
    lang: "hi", themes: ["courage", "nature"], note: "excerpt",
    text: `आ रही हिमालय से पुकार,
है उदधि गरजता बार-बार,
प्राची पश्चिम भू नभ अपार,
सब पूछ रहे हैं दिग्-दिगंत—
वीरों का कैसा हो वसंत?

फूली सरसों ने दिया रंग,
मधु लेकर आ पहुँचा अनंग,
वधु-वसुधा पुलकित अंग-अंग,
है वीर देश में किंतु कंत—
वीरों का कैसा हो वसंत?`,
    translation: `A call is coming from the Himalaya,
the ocean roars again and again;
east and west, the endless earth and sky,
every horizon is asking —
what should spring be for the brave?

The flowering mustard has lent its colour,
the god of love has come bearing honey,
the bride-earth thrills in every limb;
but the beloved is out among the land's brave —
what should spring be for the brave?`,
    translator: "verse"
  },
  {
    id: "kabir-soora-so-pahchaniye", title: "सूरा सो पहिचानीऐ", poet: "Kabir", year: "15th c.",
    lang: "hi", themes: ["courage", "devotion"],
    text: `गगन दमामा बाजिओ, परिओ नीसानै घाउ।
खेतु जु मांडिओ सूरमा, अब जूझन को दाउ॥

सूरा सो पहिचानीऐ, जु लरै दीन के हेत।
पुरजा पुरजा कटि मरै, कबहू न छाडै खेतु॥`,
    translation: `The war-drum sounds across the sky; the blow has struck its mark.
The warrior has taken the field — now is the hour to fight.

Know him as brave who fights for the sake of the helpless:
cut to pieces, piece by piece, he dies — but never leaves the field.`,
    translator: "verse"
  },

  /* ───────────────────────────── OTHER LANGUAGES (12) ───────────────────────────── */

  {
    id: "basho-old-pond", title: "古池や (The Old Pond)", poet: "Matsuo Bashō", year: "1686",
    lang: "ja", themes: ["nature", "solitude"],
    text: `古池や
蛙飛び込む
水の音`,
    translit: `furuike ya
kawazu tobikomu
mizu no oto`,
    translation: `An old pond —
a frog leaps in,
the sound of water.`,
    translator: "verse"
  },
  {
    id: "basho-sick-on-journey", title: "旅に病んで (Sick on a Journey)", poet: "Matsuo Bashō", year: "1694",
    lang: "ja", themes: ["mortality", "longing"],
    text: `旅に病んで
夢は枯野を
かけ廻る`,
    translit: `tabi ni yande
yume wa kareno wo
kakemeguru`,
    translation: `Sick on a journey —
my dreams go wandering
over withered fields.`,
    translator: "verse"
  },
  {
    id: "issa-world-of-dew", title: "露の世は (A World of Dew)", poet: "Kobayashi Issa", year: "1819",
    lang: "ja", themes: ["mortality", "longing"],
    text: `露の世は
露の世ながら
さりながら`,
    translit: `tsuyu no yo wa
tsuyu no yo nagara
sari nagara`,
    translation: `This world of dew
is a world of dew —
and yet, and yet…`,
    translator: "verse"
  },
  {
    id: "libai-quiet-night", title: "静夜思 (Quiet Night Thoughts)", poet: "Li Bai", year: "8th c.",
    lang: "zh", themes: ["longing", "solitude", "nature"],
    text: `床前明月光，
疑是地上霜。
举头望明月，
低头思故乡。`,
    translit: `chuáng qián míng yuè guāng,
yí shì dì shàng shuāng.
jǔ tóu wàng míng yuè,
dī tóu sī gù xiāng.`,
    translation: `Before my bed, the bright moonlight —
I wonder if it's frost upon the ground.
I raise my head and gaze at the bright moon;
I lower my head and think of home.`,
    translator: "verse"
  },
  {
    id: "dufu-spring-view", title: "春望 (Spring View)", poet: "Du Fu", year: "757",
    lang: "zh", themes: ["longing", "nature", "mortality"],
    text: `國破山河在，
城春草木深。
感時花濺淚，
恨別鳥驚心。
烽火連三月，
家書抵萬金。
白頭搔更短，
渾欲不勝簪。`,
    translit: `guó pò shān hé zài,
chéng chūn cǎo mù shēn.
gǎn shí huā jiàn lèi,
hèn bié niǎo jīng xīn.
fēng huǒ lián sān yuè,
jiā shū dǐ wàn jīn.
bái tóu sāo gèng duǎn,
hún yù bù shèng zān.`,
    translation: `The nation is broken; the hills and rivers remain.
Spring in the city — grass and trees grow deep.
Grieving the times, I let the flowers draw my tears;
hating this parting, I am startled by the birds.
The beacon fires have burned three months on end;
a letter from home is worth ten thousand in gold.
I scratch my white head — the hair grows ever thinner,
so thin it can hardly hold a hairpin.`,
    translator: "verse"
  },
  {
    id: "rumi-song-of-the-reed", title: "نی‌نامه (The Song of the Reed)", poet: "Rumi", year: "13th c.",
    lang: "fa", themes: ["longing", "devotion", "love"], note: "excerpt — opening of the Masnavi",
    text: `بشنو این نی چون شکایت می‌کند
از جدایی‌ها حکایت می‌کند

کز نیستان تا مرا ببریده‌اند
در نفیرم مرد و زن نالیده‌اند

سینه خواهم شرحه شرحه از فراق
تا بگویم شرح درد اشتیاق

هر کسی کو دور ماند از اصل خویش
باز جوید روزگار وصل خویش`,
    translit: `beshnow in ney chon shekāyat mikonad
az jodāyi-hā hekāyat mikonad

kaz neyestān tā marā bobride-and
dar nafiram mard o zan nālide-and

sine khāham sharhe sharhe az firāq
tā beguyam sharh-e dard-e eshtiyāq

har kasi ku dur mānd az asl-e khish
bāz juyad ruzgār-e vasl-e khish`,
    translation: `Listen to this reed, how it complains,
telling the story of separations:

"Ever since they cut me from the reed-bed,
men and women have wept at my cry.

I want a breast torn to shreds by parting,
so I can tell the pain of longing.

Whoever is kept far from their source
searches again for the time of union."`,
    translator: "verse"
  },
  {
    id: "ghalib-hazaron-khwahishen", title: "ہزاروں خواہشیں ایسی (A Thousand Desires)", poet: "Mirza Ghalib", year: "19th c.",
    lang: "ur", themes: ["longing", "love"], note: "two couplets from the ghazal",
    text: `ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے
بہت نکلے مرے ارمان لیکن پھر بھی کم نکلے

نکلنا خلد سے آدم کا سنتے آئے ہیں لیکن
بہت بے آبرو ہو کر ترے کوچے سے ہم نکلے`,
    translit: `hazāroñ ḳhvāhisheñ aisī ki har ḳhvāhish pe dam nikle
bahut nikle mire armān lekin phir bhī kam nikle

nikalnā ḳhuld se ādam kā sunte aa.e haiñ lekin
bahut be-ābrū ho kar tire kūche se ham nikle`,
    translation: `A thousand desires, each one worth dying for —
many of my longings came true, and still they were too few.

We have long heard how Adam was driven out of Paradise,
but I left your street in far greater disgrace.`,
    translator: "verse"
  },
  {
    id: "tagore-ekla-chalo", title: "একলা চলো রে (Walk Alone)", poet: "Rabindranath Tagore", year: "1905",
    lang: "bn", themes: ["courage", "solitude", "hope"], note: "excerpt",
    text: `যদি তোর ডাক শুনে কেউ না আসে তবে একলা চলো রে।
একলা চলো, একলা চলো, একলা চলো, একলা চলো রে॥

যদি কেউ কথা না কয়, ওরে ওরে ও অভাগা,
যদি সবাই থাকে মুখ ফিরায়ে, সবাই করে ভয়—
তবে পরান খুলে
ও তুই মুখ ফুটে তোর মনের কথা একলা বলো রে॥`,
    translit: `jodi tor dak shune keu na ashe tobe ekla cholo re.
ekla cholo, ekla cholo, ekla cholo, ekla cholo re.

jodi keu kotha na koy, ore ore o obhaga,
jodi shobai thake mukh phiraye, shobai kore bhoy —
tobe poran khule
o tui mukh phute tor moner kotha ekla bolo re.`,
    translation: `If no one answers your call, then walk alone.
Walk alone, walk alone, walk alone — walk on alone.

If no one speaks to you, O unlucky one,
if everyone turns their face away, if everyone is afraid —
then open up your heart,
and speak your mind out loud, alone.`,
    translator: "verse"
  },
  {
    id: "rilke-herbsttag", title: "Herbsttag (Autumn Day)", poet: "Rainer Maria Rilke", year: "1902",
    lang: "de", themes: ["nature", "solitude", "mortality"],
    text: `Herr: es ist Zeit. Der Sommer war sehr groß.
Leg deinen Schatten auf die Sonnenuhren,
und auf den Fluren laß die Winde los.

Befiehl den letzten Früchten voll zu sein;
gib ihnen noch zwei südlichere Tage,
dränge sie zur Vollendung hin und jage
die letzte Süße in den schweren Wein.

Wer jetzt kein Haus hat, baut sich keines mehr.
Wer jetzt allein ist, wird es lange bleiben,
wird wachen, lesen, lange Briefe schreiben
und wird in den Alleen hin und her
unruhig wandern, wenn die Blätter treiben.`,
    translation: `Lord: it is time. The summer was immense.
Lay your shadow on the sundials,
and on the meadows let the winds loose.

Command the last fruits to be full;
give them two more southern days,
press them toward ripeness, and chase
the last sweetness into the heavy wine.

Whoever has no house now will build none.
Whoever is alone now will stay alone a long time,
will wake, and read, and write long letters,
and wander restless up and down the avenues
when the leaves are drifting.`,
    translator: "verse"
  },
  {
    id: "verlaine-il-pleure", title: "Il pleure dans mon cœur (It Weeps in My Heart)", poet: "Paul Verlaine", year: "1874",
    lang: "fr", themes: ["solitude", "longing", "nature"],
    text: `Il pleure dans mon cœur
Comme il pleut sur la ville ;
Quelle est cette langueur
Qui pénètre mon cœur ?

Ô bruit doux de la pluie
Par terre et sur les toits !
Pour un cœur qui s'ennuie,
Ô le chant de la pluie !

Il pleure sans raison
Dans ce cœur qui s'écœure.
Quoi ! nulle trahison ?…
Ce deuil est sans raison.

C'est bien la pire peine
De ne savoir pourquoi
Sans amour et sans haine
Mon cœur a tant de peine !`,
    translation: `It weeps in my heart
the way it rains on the town;
what is this languor
seeping into my heart?

O soft sound of the rain
on the ground and on the roofs!
For a heart that is weary,
O the song of the rain!

It weeps without reason
in this heart sick of itself.
What — no betrayal?…
This grief has no reason.

That is the worst pain of all,
not to know why,
without love and without hate,
my heart has so much pain!`,
    translator: "verse"
  },
  {
    id: "pushkin-ya-vas-lyubil", title: "Я вас любил (I Loved You)", poet: "Alexander Pushkin", year: "1829",
    lang: "ru", themes: ["love", "longing"],
    text: `Я вас любил: любовь ещё, быть может,
В душе моей угасла не совсем;
Но пусть она вас больше не тревожит;
Я не хочу печалить вас ничем.
Я вас любил безмолвно, безнадежно,
То робостью, то ревностью томим;
Я вас любил так искренно, так нежно,
Как дай вам бог любимой быть другим.`,
    translit: `Ya vas lyubil: lyubov' eshchyo, byt' mozhet,
V dushe moyey ugasla ne sovsem;
No pust' ona vas bol'she ne trevozhit;
Ya ne khochu pechalit' vas nichem.
Ya vas lyubil bezmolvno, beznadezhno,
To robost'yu, to revnost'yu tomim;
Ya vas lyubil tak iskrenno, tak nezhno,
Kak day vam bog lyubimoy byt' drugim.`,
    translation: `I loved you — and perhaps this love of mine
has not yet wholly died out in my soul;
but let it trouble you no longer;
I would not sadden you in any way.
I loved you silently, without hope,
tormented now by shyness, now by jealousy;
I loved you so sincerely, so tenderly —
may God grant you are loved like that by another.`,
    translator: "verse"
  },
  {
    id: "becquer-rima-xxi", title: "Rima XXI (What Is Poetry?)", poet: "Gustavo Adolfo Bécquer", year: "1871",
    lang: "es", themes: ["love", "joy"],
    text: `¿Qué es poesía?, dices mientras clavas
en mi pupila tu pupila azul.
¿Qué es poesía? ¿Y tú me lo preguntas?
Poesía… eres tú.`,
    translation: `"What is poetry?" you ask, as you fix
your blue eyes on mine.
What is poetry? And you are asking me?
Poetry… is you.`,
    translator: "verse"
  },
  {
    id: "khayyam-caravan-of-life", title: "این قافله عمر (This Caravan of Life)", poet: "Omar Khayyam", year: "12th c.",
    lang: "fa", themes: ["life", "joy", "mortality"],
    text: `این قافله عمر عجب می‌گذرد
دریاب دمی که با طرب می‌گذرد
ساقی غم فردای حریفان چه خوری
پیش آر پیاله را که شب می‌گذرد`,
    translit: `in qāfele-ye omr ajab mi-gozarad
daryāb dami ke bā tarab mi-gozarad
sāqi, gham-e fardā-ye harifān che khori
pish ār piyāle rā ke shab mi-gozarad`,
    translation: `This caravan of life passes strangely by —
catch the breath that passes in delight.
Cupbearer, why grieve over your friends' tomorrow?
Bring the cup — the night is passing.`,
    translator: "verse"
  },
  {
    id: "horace-carpe-diem", title: "Carpe Diem (Odes I.11)", poet: "Horace", year: "23 BC",
    lang: "la", themes: ["life", "mortality", "wisdom"],
    text: `Tu ne quaesieris, scire nefas, quem mihi, quem tibi
finem di dederint, Leuconoe, nec Babylonios
temptaris numeros. ut melius, quidquid erit, pati,
seu pluris hiemes seu tribuit Iuppiter ultimam,
quae nunc oppositis debilitat pumicibus mare
Tyrrhenum: sapias, vina liques, et spatio brevi
spem longam reseces. dum loquimur, fugerit invida
aetas: carpe diem, quam minimum credula postero.`,
    translation: `Don't ask — it is forbidden to know — what end the gods have given
to me, to you, Leuconoë; don't meddle with Babylonian
star-tables. How much better to bear whatever will be,
whether Jupiter grants us more winters, or this is the last,
the one now wearing out the Tyrrhenian sea against the cliffs.
Be wise, strain the wine, and cut long hope
down to a short span. Even as we speak, envious time
has fled: seize the day, and trust as little as you can in tomorrow.`,
    translator: "verse"
  }
];

if (typeof module !== 'undefined' && module.exports) module.exports = VERSE_POEMS;
else window.POEMS = VERSE_POEMS;
