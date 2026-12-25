# .yash

An open file format for interactive, animated media: invitations, cards, tiny stories. A `.yash` file is plain JSON, runs no code, and opens in any tool that follows the spec.

- **Spec:** [SPEC.md](SPEC.md) (v0.1 draft)
- **Guide:** [docs/GUIDE.md](docs/GUIDE.md)
- **Web studio:** `web/index.html`, to create, preview, open and save `.yash` files
- **Reference library:** `src/yash.js` (parse and validate) and `src/render.js` (browser renderer)
- **CLI:** `cli/yash.js` (`validate`, `init`)
- **Example:** `examples/birthday-invite.yash`

## Quick start
```bash
git clone https://github.com/YashK-194/.yash-extension.git
cd .yash-extension
python3 -m http.server 8000    # then open http://localhost:8000/web/
npm test                       # validates the example (Node 18+)
```

## Layout
```
SPEC.md          format specification
docs/GUIDE.md    how to use it
src/             validator + renderer (no dependencies)
cli/             command-line tool
web/             the studio (viewer + creator)
examples/        sample files
```

## Contributing
Everyone is welcome. Open an issue to propose a format change (describe the use case first), or send a pull request. Keep the reference code dependency-free, and keep files unable to run code.

## License
MIT. See [LICENSE](LICENSE).
