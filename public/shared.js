/*
 * Lists used by both the browser (window.VERSE_SHARED) and the server (require).
 * Keep everything here plain data so both sides agree on what is valid.
 */
(function (root) {
  const THEMES = {
    love: 'love', nature: 'nature', mortality: 'death & time', devotion: 'devotion & spirit',
    hope: 'hope', solitude: 'solitude', longing: 'longing', courage: 'freedom & courage',
    life: 'life & choice', joy: 'joy', wisdom: 'wisdom'
  };

  const LANGS = {
    en: 'english', hi: 'hindi', ur: 'urdu', bn: 'bengali', pa: 'punjabi', mr: 'marathi',
    gu: 'gujarati', ta: 'tamil', te: 'telugu', sa: 'sanskrit', fa: 'persian', ar: 'arabic',
    ja: 'japanese', zh: 'chinese', de: 'german', fr: 'french', es: 'spanish', it: 'italian',
    pt: 'portuguese', ru: 'russian', la: 'latin', other: 'other'
  };

  const RTL = ['fa', 'ur', 'ar'];

  const LIMITS = {
    title: 200,
    text: 20000,
    translation: 20000,
    translit: 20000,
    maxThemes: 4,
    usernameMin: 3,
    usernameMax: 20,
    passwordMin: 8,
    passwordMax: 200
  };

  /** Languages that don't need an English translation when a user adds a poem. */
  const NO_TRANSLATION_NEEDED = ['en', 'hi'];

  const shared = { THEMES, LANGS, RTL, LIMITS, NO_TRANSLATION_NEEDED };
  if (typeof module !== 'undefined' && module.exports) module.exports = shared;
  else root.VERSE_SHARED = shared;
})(typeof window !== 'undefined' ? window : globalThis);
