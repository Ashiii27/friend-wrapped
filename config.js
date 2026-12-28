// This is the only file you need to edit.
// Keep text inside "quotes" and keep the comma at the end of each entry.
// {friend} and {me} are replaced by the two names, anywhere you write them.

window.CONFIG = {
  friend: "Sam",
  me: "Your friend",

  // Shows a small "sample data" line. Delete it once the words are yours.
  demo: true,

  // Colours: "rosewood", "winter" or "daybreak"
  look: "rosewood",

  // The scenes, in order. Remove one to skip it, or move it to reorder.
  scenes: ["decoy", "boot", "quiz", "stats", "renew", "memories", "note", "call", "countdown"],

  // The browser tab, and what it says when they switch to another tab
  tabTitle: "OK, this one is for {friend}",
  tabAway: "Excuse me, {friend}?",

  // 1. The most boring note in the world. It doesn't last.
  decoy: {
    tab: "note_final_FINAL.txt",
    lines: ["Dear {friend},", "Happy New Year.", "Regards,", "{me}"],
    button: "Oh. Thanks.",
    wait: "Wait, you actually believed that?",
  },

  // 2. The terminal, a loading bar that can go backwards, and error popups
  boot: [
    "$ ./open_gift --for {friend}",
    "Looking for a normal card... none found",
    "Reason: sender studies computer science",
  ],
  loading: [
    { to: 38, text: "Downloading 2026" },
    { to: 74, text: "Removing the embarrassing parts" },
    { to: 61, text: "Found more embarrassing parts" },
    { to: 99, text: "Almost there" },
    { to: 7, text: "Oops, wrong button" },
    { to: 100, text: "Fine. Done." },
  ],
  popups: [
    "Too many memories. Please buy more RAM.",
    "{friend} is already five minutes late to this gift.",
    "Your last brain cell has stopped responding.",
    "Error: no error found. Suspicious.",
    "Someone ate the last momo. We know who.",
    "This popup is here for emotional support.",
    "Click OK to admit {me} is funnier.",
  ],

  // 3. Questions only the two of you can answer.
  //    Capitals and punctuation don't matter. List every answer you'd accept.
  quiz: [
    { question: "What do we always end up ordering?", answers: ["momos", "momo", "dumplings"], hint: "Steamed, never fried." },
    { question: "Which trip did we plan for a year before going?", answers: ["goa"], hint: "Three letters and a beach." },
  ],
  wrongReplies: ["Wow. No.", "I'm telling everyone you said that.", "Our friendship just lost 10 points."],
  // The last question. The "lie" button runs away until it gives up.
  trick: { question: "Who is the better friend?", truth: "{me}", lie: "Me, obviously", giveUp: "Fine. {me}." },

  // 4. The year in numbers, full screen.
  //    "rain" falls from the sky and "twist" is the punchline. Both are optional.
  statsTitle: "Our 2026, with evidence",
  stats: [
    { value: 147, label: "times you said “I'm five minutes away”", twist: "True: 3 times", rain: "⏰" },
    { value: 62, label: "plates of momos we shared", twist: "“Shared”", rain: "🥟" },
    { value: 4316, label: "memes you sent me after midnight", twist: "Funny ones: 11", rain: "💀" },
    { value: 1, label: "trip that escaped the group chat", twist: "Miracle", rain: "🌴" },
  ],

  // 5. The subscription they can't cancel
  renew: {
    title: "Your friendship plan expires on 31 December",
    text: "Renew now to keep all your benefits.",
    perks: ["Unlimited complaining, any hour", "One honest opinion a week, unasked", "Free tech support, with sighing"],
    yes: "Renew for 2027",
    no: "Cancel my plan",
    cancelReplies: [
      "Are you sure? You'd have to make new friends.",
      "Cancellation needs a form, a stamp and my mother's approval.",
      "Your request is number 48,212 in the queue.",
      "The cancel button is getting tired.",
      "The cancel button has quit. Please renew.",
    ],
    receipt: [
      ["Friendship, 1 year", "₹0"],
      ["Emotional damage", "included"],
      ["Late fee", "147 × 5 min"],
      ["Total due", "1 plate of momos"],
    ],
    stamp: "Stuck with me",
  },

  // 6. Memories, as a pile they can throw around. "photo" is optional: put the
  //    picture in the photos folder and write its name here: photo: "goa.jpg"
  memoriesTitle: "Throw these around",
  memories: [
    { date: "February", title: "fix: missed the last bus", text: "We walked home for two hours and it became the best conversation of the winter." },
    { date: "May", title: "feat: survive exam week", text: "Four subjects, one shared set of notes, and a chai bill we don't talk about." },
    { date: "August", title: "release: goa v1.0", text: "A year of planning, forgotten sunscreen, zero regrets." },
    { date: "November", title: "docs: that phone call", text: "You picked up at 2 am and didn't ask why. I haven't forgotten it." },
  ],

  // 7. Your note. Each entry is one paragraph.
  //    Text between ~~ and ~~ is typed, then deleted, as if you changed your mind.
  noteTitle: "Dear {friend},",
  note: [
    "You asked me for a note, and I ~~panicked~~ wrote some code instead. It turns out the code still needed a note.",
    "You are ~~so annoying~~ one of the best parts of my year. Thank you for the calls you picked up, the plans you kept, and the ones you cancelled so that we could both sleep.",
    "I hope next year is kind to you. I plan to be around for it.",
  ],
  noteEnd: "{me}",

  // 8. Film credits, interrupted by a phone call from you.
  //    Record yourself, put the file in the sounds folder and set voice: "call.mp3".
  //    The lines are shown as subtitles, and they work without a recording too.
  call: {
    credits: [
      ["Starring", "{friend}"],
      ["Directed by", "{me}"],
      ["Stunts", "Also {friend}, by accident"],
      ["Catering", "Momos"],
      ["Timekeeping", "Nobody"],
      ["Animals harmed", "One pigeon, emotionally"],
      ["The end", "Thank you for watching"],
    ],
    from: "Calling from inside the website",
    decline: "Nice try. Both buttons accept now.",
    voice: "",
    lines: ["Hello? Is this thing on?", "You really thought it ended with credits?", "There's one more thing.", "Look up at midnight."],
  },

  // 9. The countdown, in your friend's local time: year-month-dayThour:minute
  countdownTitle: "The last part opens at midnight",
  countdownTo: "2027-01-01T00:00",
  areWeThereYet: ["No.", "Still no.", "Asking made it slower. Look.", "The clock and I have discussed it. No.", "Go drink some water."],
  // Spelled out in fireworks, one after another
  fireworks: ["{friend}", "2027", "Same team?", "Always"],
  finale: "Happy New Year!",
  finaleText: "Tap the sky. Tap everything, actually.",

  // Tap the moon, the two people or the cat on the roof
  rooftop: {
    moon: ["Ow.", "I'm working.", "Do you poke the sun like this?", "Last warning.", "That's it. I'm leaving."],
    friend: ["Is there food?", "I'm five minutes away.", "Who drew my hair?"],
    me: ["I made this!", "Say something nice.", "It's cold up here."],
    cat: ["Meow.", "I live here.", "Rent is due."],
  },
};
