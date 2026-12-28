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
  scenes: ["boot", "quiz", "stats", "memories", "note", "countdown"],

  // The browser tab
  tabTitle: "A little something for {friend}",

  // 1. Lines the terminal types out
  boot: [
    "$ ./open_gift --for {friend}",
    "Looking for a card... none found",
    "Reason: sender studies computer science",
    "Loading 2026 instead... done",
  ],

  // 2. Questions only the two of you can answer.
  //    Capitals and punctuation don't matter. List every answer you'd accept.
  quiz: [
    {
      question: "What do we always end up ordering?",
      answers: ["momos", "momo", "dumplings"],
      hint: "Steamed, never fried.",
    },
    {
      question: "Which trip did we plan for a year before going?",
      answers: ["goa"],
      hint: "Three letters and a beach.",
    },
  ],

  // 3. The year in numbers
  statsTitle: "Our 2026, by the numbers",
  stats: [
    { value: 147, label: "times you said “I'm five minutes away”" },
    { value: 3, label: "times you were five minutes away" },
    { value: 62, label: "plates of momos, shared unfairly" },
    { value: 1, label: "trip that finally left the group chat" },
  ],

  // 4. Memories. "photo" is optional: put the picture in the photos folder
  //    and write its name here, like photo: "goa.jpg"
  memoriesTitle: "Commits from this year",
  memories: [
    {
      date: "February",
      title: "fix: missed the last bus",
      text: "We walked home for two hours and it became the best conversation of the winter.",
    },
    {
      date: "May",
      title: "feat: survive exam week",
      text: "Four subjects, one shared set of notes, and a chai bill we don't talk about.",
    },
    {
      date: "August",
      title: "release: goa v1.0",
      text: "A year of planning, forgotten sunscreen, zero regrets.",
    },
    {
      date: "November",
      title: "docs: that phone call",
      text: "You picked up at 2 am and didn't ask why. I haven't forgotten it.",
    },
  ],

  // 5. Your note. Each entry is one paragraph.
  noteTitle: "Dear {friend},",
  note: [
    "You asked me for a note, and I tried to get out of it by writing code. It turns out the code still needed a note.",
    "Thank you for this year. For the calls you picked up, the plans you kept, and the ones you cancelled so that we could both sleep.",
    "I hope next year is kind to you. I plan to be around for it.",
  ],
  noteEnd: "{me}",

  // 6. The countdown, in your friend's local time: year-month-dayThour:minute
  countdownTitle: "The last part opens at midnight",
  countdownTo: "2027-01-01T00:00",
  finale: "Happy New Year!",
  finaleText: "Tap the sky for more.",
};
