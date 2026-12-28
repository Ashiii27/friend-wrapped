# Friend wrapped

A website you make as a gift. It opens as the most boring note ever written.
Then the note shatters.

Behind it: a loading bar that goes backwards, a flood of error popups, a quiz
with a button that runs away, your year in giant numbers, a friendship
subscription that can't be cancelled, memories to throw around, a real note,
film credits interrupted by a phone call from you, and fireworks that spell
their name at midnight.

![Two friends on a rooftop cheering at fireworks that spell a word](preview.png)

No build step and nothing to install. Everything personal is in `config.js`.

## Make one for your friend

1. Get a copy: click **Use this template** or **Code > Download ZIP** on GitHub, or run
   `git clone https://github.com/Ashiii27/friend-wrapped.git`.
2. Open `config.js` in any text editor and change the words.
3. Put pictures in `photos/` and add their names to your memories.
4. Record a voice message, put it in `sounds/`, and add its name to `call`.
5. Double-click `index.html` to see it.
6. Delete the `demo: true,` line.

## What's in the folder

| File | What it does | Edit it? |
| --- | --- | --- |
| `config.js` | Every word, name, number, joke and date | Yes |
| `photos/`, `sounds/` | Your pictures and your voice | Yes |
| `style.css` | Colours and layout, with the looks at the top | If you like |
| `js/scenes.js` | One function for each scene | Only to add a scene |
| `js/sky.js` | The rooftop, the moon and the cat | No |
| `js/kit.js`, `js/app.js` | Sounds, effects and moving between scenes | No |
| `preview.png` | The picture in this README | Delete it if you like |

## Handy things

- **Skip or reorder scenes:** edit the `scenes` list in `config.js`.
- **See one scene:** add its name to the address, like `index.html#call` or
  `index.html#party` for the fireworks. Pass the quiz once first.
- **Start over:** choose **Watch it all again** on the countdown, or open `index.html#decoy`.
- **Delete as you type:** in the note, `You are ~~annoying~~ great` types the
  rude word, deletes it, and carries on.
- **Hidden things:** tap the moon, the two friends or the cat on the roof.
- **Other occasions:** for a birthday, change `countdownTo`, `finale` and `fireworks`.
- **Less motion:** if a device asks for reduced motion, the site stays calm.

## Add a scene

Write a function in the `Gift.scenes` object in `js/scenes.js`, then add its name
to the `scenes` list in `config.js`:

```js
song(root) {
  root.append(title('Our song'), text('p', C.song), moves('song'));
},
```

## Send it

Put the folder on any static host and share the link, or print it as a QR code.
On GitHub Pages with a free account the repository must be public, so anyone
can read your note and see your photos there.

**The quiz is for fun, not security.** Anyone with the link can read `config.js`,
including the answers and the note. Leave out anything you wouldn't want seen.

## License

[MIT](LICENSE). Use it, change it and share it, as long as you keep the license file.
