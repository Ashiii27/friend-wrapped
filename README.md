<div align="center">

<img src="docs/hero.gif" width="800" alt="A plain note that says Dear Sam, Happy New Year. Its letters fall off, the page shatters like glass, and fireworks over a city spell Sam.">

# Friend wrapped

**It opens as the most boring note ever written. Then the note shatters.**

A funny little website you make as a gift for one friend.<br>
Answer a few questions, get a link, send it. No coding, no account, no cost.

<a href="https://ashiii27.github.io/friend-wrapped/create.html"><img src="docs/button-make.svg" height="52" alt="Make one for a friend"></a>
&nbsp;
<a href="https://ashiii27.github.io/friend-wrapped/#decoy"><img src="docs/button-sample.svg" height="52" alt="See the sample"></a>

[What they see](#what-your-friend-sees) · [Make one](#make-one) · [Everything you can change](#everything-you-can-change) · [Privacy](#who-can-read-it) · [Fix a problem](#if-something-goes-wrong) · [For developers](#for-developers)

</div>

## What your friend sees

The sample quiz answers are `momos` and `goa`.

<table>
<tr>
<td width="33%" align="center" valign="top"><img src="docs/1-note.png" width="240" alt="A plain white page with a short, dull note"><br><b>1. A boring note</b><br>One click and it falls apart.</td>
<td width="33%" align="center" valign="top"><img src="docs/2-popups.png" width="240" alt="Old-fashioned error popups covering the screen"><br><b>2. Loading, badly</b><br>The bar goes backwards, then the errors arrive.</td>
<td width="33%" align="center" valign="top"><img src="docs/3-quiz.png" width="240" alt="A quiz asking who the better friend is, with one button tilted and out of place"><br><b>3. A quiz</b><br>Only they know the answers. The last wrong button runs away.</td>
</tr>
<tr>
<td width="33%" align="center" valign="top"><img src="docs/4-numbers.png" width="240" alt="The number 147 filling a bright screen with a punchline stamped on it"><br><b>4. Your year in numbers</b><br>Each with a punchline and falling emoji.</td>
<td width="33%" align="center" valign="top"><img src="docs/5-receipt.png" width="240" alt="A printed receipt for one year of friendship, stamped Stuck with me"><br><b>5. A plan they can't cancel</b><br>The cancel button gives up first.</td>
<td width="33%" align="center" valign="top"><img src="docs/6-memories.png" width="240" alt="A pile of polaroid-style memory cards"><br><b>6. Your memories</b><br>A pile of cards to throw around.</td>
</tr>
<tr>
<td width="33%" align="center" valign="top"><img src="docs/7-letter.png" width="240" alt="A handwritten note on paper"><br><b>7. The real note</b><br>It types something rude, deletes it, and writes the nice version.</td>
<td width="33%" align="center" valign="top"><img src="docs/8-call.png" width="240" alt="An incoming phone call screen over film credits"><br><b>8. Credits, then a call</b><br>You interrupt the ending. Decline doesn't work.</td>
<td width="33%" align="center" valign="top"><img src="docs/9-fireworks.png" width="240" alt="Fireworks spelling a name above two friends on a rooftop"><br><b>9. Midnight</b><br>A countdown, then fireworks that spell their name.</td>
</tr>
</table>

They can also tap the moon, the cat and the two people on the roof.

## Make one

There are three ways. Most people want the first.

| | Best for | Photos and your voice | Needs |
| --- | --- | :---: | --- |
| [**A. Send a link**](#a-send-a-link) | Doing it on your phone, right now | No | Nothing |
| [**B. Download the website**](#b-download-the-website) | The full version, or a QR code on a card | Yes | A free place to host it |
| [**C. Edit the files**](#c-edit-the-files) | People who like a text editor | Yes | A copy of this repo |

### A. Send a link

<img src="docs/maker-numbers.png" width="800" alt="The form on the Numbers step, with two bright tiles filled in: 147 times you said I'm five minutes away, and 62 pizzas we shared">

1. Open **[the form](https://ashiii27.github.io/friend-wrapped/create.html)** on a phone or a computer.
2. Go through the steps with **Next**. Only the names and the note are required. Anything you leave empty is left out or keeps its original joke.

   | Step | What it asks |
   | --- | --- |
   | **Names** | Their name, your name, one of three skies, and the year |
   | **Quiz** | Questions only they can answer, every answer you'd accept, and a hint |
   | **Numbers** | Funny counts from your year, a punchline, and an emoji that rains down |
   | **Memories** | When, what happened, and a photo if you like |
   | **Note** | The real note, plus the "type it, then delete it" trick |
   | **Call** | A voice recording, the subtitles, and the film credits |
   | **Midnight** | The date to count down to, and the words the fireworks spell |
   | **Jokes** | Every other line in the gift, and which scenes to include |
   | **Send** | A summary of what's in and what's missing, then the link and the download |

3. Press **Preview** at any time to see the scene you're working on, with your words in it.
4. On **Send**, press **Play it from the start** and go through it once, like your friend will.
5. Press **Copy the link** and paste it in a chat.
6. Keep a copy of the link. The gift lives inside it, so nobody can recover it for you.

Your draft is saved in your browser as you type, so you can close the page and come back on the same device.

### B. Download the website

Use this to include photos and your voice, or to get an address short enough for a QR code.

1. Fill in the form as above. Add photos under **Memories** and a recording under **Call**. A phone's voice recorder is perfect, and 15 to 30 seconds is plenty.
2. On **Send**, press **Download**. You get a file like `gift-for-sam.zip`.
3. Unzip it and open `index.html` to check it.
4. Put the folder online:
   - **[Netlify Drop](https://app.netlify.com/drop)** is the easiest: drag the folder onto the page. A free account keeps it online.
   - **GitHub Pages** works too, but on a free account the repository must be public, so anyone can read your note and see your photos there.
5. Open the address on your own phone and go through it once.
6. Send the address, or turn it into a QR code and print it on a very plain card.

To change something later, go back to the form in the same browser, download it again, and replace the old folder.

### C. Edit the files

1. Click **Use this template** or **Code > Download ZIP** at the top of this page, or run:

   ```sh
   git clone https://github.com/Ashiii27/friend-wrapped.git
   ```

2. Open `config.js` in any text editor and change the words. Notes in the file explain each part.
3. Put pictures in `photos/` and write their names in your memories, like `photo: "goa.jpg"`.
4. Put a recording in `sounds/` and write its name in `call`, like `voice: "call.mp3"`.
5. Delete the `demo: true,` line.
6. Double-click `index.html` to see it, then put the folder online as in [B](#b-download-the-website).

**Don't put a real gift in a public repository.** Old versions stay in its history even after you delete them.

## Make it a good one

- **Be specific.** "You picked up at 2 am and didn't ask why" beats "you're always there for me".
- **Guess the numbers.** Rough guesses are funnier than facts.
- **Record your voice.** Nobody expects a website to call them.
- **Interrupt yourself.** In the note, `You are ~~so annoying~~ great` types the rude part, deletes it, and carries on.
- **Keep fireworks short.** One or two short words are the easiest to read.
- **Use it for a birthday.** Change the date and the big words under **Midnight**, then the lines about New Year and 31 December under **Jokes**.

## Everything you can change

The form covers all of this. The names on the left are what the settings are called in `config.js`.

<details>
<summary><b>Show every setting</b></summary>

| Setting | What it does |
| --- | --- |
| `friend`, `me` | The two names. Write `{friend}` or `{me}` anywhere to use them. |
| `year` | The year it's about. `{year}` becomes that year, and `{next}` the one after. |
| `look` | The colours: `rosewood`, `winter` or `daybreak` |
| `scenes` | Which scenes to show, and in what order. It always ends in fireworks. |
| `tabTitle`, `tabAway` | The browser tab, and what it says when they switch to another tab |
| `decoy` | The boring note: `tab`, `lines`, `button`, and `wait`, the line before it shatters |
| `boot` | The lines the loading screen types |
| `loading` | Each stage of the bar: `to` a percentage, and its `text`. A smaller number goes backwards. |
| `popups` | The error messages |
| `quiz` | `question`, `answers` and an optional `hint`. Capitals and punctuation don't matter. |
| `wrongReplies` | What it says after a wrong answer |
| `trick` | The last question: `question`, `truth`, the `lie` that runs away, and `giveUp` |
| `statsTitle`, `stats` | The title, then `value`, `label`, and an optional `twist` and `rain` |
| `renew` | The plan: `title`, `text`, `perks`, `yes`, `no`, `cancelReplies`, `receipt`, `stamp` |
| `memoriesTitle`, `memories` | The title, then `date`, `title`, `text`, and an optional `photo` with its description in `alt` |
| `noteTitle`, `note`, `noteEnd` | How the note starts, its paragraphs, and how it's signed |
| `call` | `credits`, then `from`, `decline`, `voice` and `lines`, the subtitles |
| `countdownTitle`, `countdownTo` | The title, and the moment in your friend's own time zone: `2027-01-01T00:00` |
| `areWeThereYet` | The replies when they press "Are we there yet?" |
| `fireworks` | The words the fireworks spell, one after another |
| `finale`, `finaleText` | The words under the fireworks |
| `rooftop` | What the `moon`, `friend`, `me` and `cat` say when tapped |
| `demo` | Shows the "This is a sample" line. Delete it in a real gift. |

</details>

## Who can read it

- **While you write:** your answers, photos and recording stay in your browser. Nothing is uploaded.
- **In a link:** the gift is packed into the part after `#`, which browsers don't send to the website. Whoever has the link has the gift.
- **On your own site:** anyone who has the address can open it.
- **The quiz is a joke, not a lock.** Someone curious can find the answers without playing. Leave out passwords and anything you wouldn't want passed around.

The pages load their fonts from Google Fonts. There are no trackers.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| **"This gift didn't open"** | The chat app probably cut the link short. Send it again on its own line, or use the download. |
| **"Fix this in config.js"** | Follow the line below it. It's usually a missing comma or quote mark. |
| **A drawing instead of your photo** | The name in `config.js` doesn't match the file in `photos/`. Capitals count. |
| **It starts at the countdown** | You've already watched it in this browser. Press **Watch it all again**. |
| **No sound** | Browsers wait for a tap before playing sound. Check the **Sound** button and the phone's silent switch. |
| **Someone is stuck on the quiz** | After three wrong tries, a button lets them skip the question. |
| **Your draft is gone** | Drafts stay in one browser on one device, and private windows forget them. |
| **Very little moves** | The device asks for reduced motion, so the site stays calm on purpose. |

## For developers

Plain HTML, CSS and JavaScript, with no build step and nothing to install. To run it:

```sh
cd friend-wrapped
python3 -m http.server 8000
```

Then open `http://localhost:8000/create.html` for the form, or `http://localhost:8000` for the sample.

| File | What it does |
| --- | --- |
| `config.js` | The sample gift, and the file people edit by hand |
| `index.html`, `style.css` | The gift. The three looks are at the top of the stylesheet. |
| `create.html`, `create.css`, `js/create.js` | The form |
| `js/starter.js` | The words every new gift starts with |
| `js/link.js` | Packs a gift into a link and opens it again |
| `js/zip.js` | Builds the download in the browser |
| `js/scenes.js` | One function for each scene |
| `js/app.js` | Checks the settings and moves between scenes |
| `js/kit.js`, `js/sky.js` | Text, sounds and effects, and the rooftop |

**How a link works.** `js/link.js` keeps only what differs from `js/starter.js`, compresses it, and adds a short check at the end so a cut link is noticed. That's why editing a line in `starter.js` also changes it in links people have already sent.

**Jump to a scene.** Add its name to the address, like `#call`, or `#party` for the fireworks. Pass the quiz once first.

**Add a scene.** Write a function in `Gift.scenes` in `js/scenes.js`:

```js
song(root) {
  root.append(title('Our song'), text('p', C.song), moves('song'));
},
```

Add `song: "..."` and the scene's name to `config.js`. To offer it in the form too, add both to `js/starter.js`, then a label in `SCENES` and a field in `STEPS` in `js/create.js`.

**Add a look.** Copy a block at the top of `style.css`, rename it, and add it to `LOOKS` in `js/create.js`.

**Host your own form.** Use this template, then turn on GitHub Pages for the `main` branch. Links made there point to your copy.

## License

[MIT](LICENSE). Use it, change it and share it, as long as you keep the license file.
