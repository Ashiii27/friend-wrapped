# Friend wrapped

A small website you make as a gift: a terminal boots up, your friend answers
questions only they would know, and then they get your year in numbers, your
memories, a note from you, and a countdown that ends in fireworks spelling
their name.

![Fireworks spelling the name Sam over a city rooftop](preview.png)

No build step and nothing to install. Everything personal is in `config.js`.

## Make one for your friend

1. Get a copy: click **Use this template** or **Code > Download ZIP** on GitHub, or run
   `git clone https://github.com/Ashiii27/friend-wrapped.git`.
2. Open `config.js` in any text editor and change the words.
3. Put pictures in `photos/` and add their names to your memories.
4. Double-click `index.html` to see it.
5. Delete the `demo: true,` line.

## What's in the folder

| File | What it does | Edit it? |
| --- | --- | --- |
| `config.js` | Names, questions, numbers, memories, note, date | Yes |
| `photos/` | Your pictures | Yes |
| `style.css` | Colours and layout, with the looks at the top | If you like |
| `app.js` | Runs the scenes | Only to add a scene |
| `preview.png` | The picture in this README | Delete it if you like |

## Handy things

- **Skip or reorder scenes:** edit the `scenes` list in `config.js`.
- **Other occasions:** for a birthday, change `countdownTo`, `finale` and the titles.
- **Preview the fireworks:** open `index.html#party`.
- **See the quiz again:** once you pass it, your browser remembers. Open `index.html#quiz`.
- **Missing photo:** the card shows a drawing instead, so check each picture before you send it.

## Add a scene

Write a function in the `scenes` object in `app.js`, then add its name to the
`scenes` list in `config.js`:

```js
song(root) {
  root.append(title('Our song'), text('p', C.song), moves('song'));
},
```

## Send it

Put the folder on any static host and share the link, or turn the link into a
QR code and print it on a card.

- **Netlify Drop:** drag the folder onto the page. A free account keeps it online.
- **GitHub Pages:** on a free account the repository must be public, so anyone
  can read your note and see your photos there.

**The quiz is for fun, not security.** Anyone with the link can read `config.js`,
including the answers and the note. Leave out anything you wouldn't want seen.

## License

[MIT](LICENSE). Use it, change it and share it, as long as you keep the license file.
