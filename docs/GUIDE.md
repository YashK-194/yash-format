# Guide: make and run your first .yash file

## 1. Open the studio
Browsers block modules from `file://`, so serve the repo folder:
```bash
cd .yash-extension
python3 -m http.server 8000      # or: npx serve .
```
Open http://localhost:8000/web/. You'll see the example on the right and its source on the left.

## 2. Edit
Change the text in the left box. The preview updates as you type, and mistakes appear underneath in plain words (for example: `unknown scene "detials"`). Use **Save .yash** to download your file and **Open .yash** to load one.

## 3. The building blocks
- A file has **scenes**. Each scene has **elements**: `text`, `button`, `shape`, `image`.
- Give an element `"anim": { "name": "pop" }` to animate it.
- Give a button `"on": { "tap": [ { "do": "goto", "scene": "thanks" } ] }` to make it do something.
- All fields are listed in [SPEC.md](../SPEC.md).

## 4. Check a file from the command line
```bash
node cli/yash.js init invite.yash       # copy the example
node cli/yash.js validate invite.yash   # prints OK or a list of problems
```
Install globally with `npm install -g .` to get the `yash` command.

## 5. Show a .yash file on your own website
```html
<div id="here"></div>
<script type="module">
  import { parse, validate } from './src/yash.js';
  import { render } from './src/render.js';
  const doc = parse(await (await fetch('invite.yash')).text());
  if (!validate(doc).length) render(doc, document.getElementById('here'));
</script>
```

## 6. Build your own viewer or editor
Read [SPEC.md](../SPEC.md) and follow section 7 (security rules). `src/yash.js` is the reference validator: if your tool and the validator disagree, open an issue.
