#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parse, validate } from '../src/yash.js';

const [cmd, file] = process.argv.slice(2);
if (cmd === 'validate' && file) {
  try {
    const errs = validate(parse(readFileSync(file, 'utf8')));
    if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
    console.log('OK: ' + file);
  } catch (e) { console.error(e.message); process.exit(1); }
} else if (cmd === 'init' && file) {
  if (existsSync(file)) { console.error(file + ' already exists'); process.exit(1); }
  writeFileSync(file, readFileSync(new URL('../examples/birthday-invite.yash', import.meta.url)));
  console.log('Created ' + file + ' (edit it, then run: yash validate ' + file + ')');
} else {
  console.log('Usage:\n  yash validate <file.yash>   check a file against the spec\n  yash init <new.yash>        start from the example invitation');
}
