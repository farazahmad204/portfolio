# Faraz Ahmad: portfolio

Personal portfolio site of Faraz Ahmad, embedded software and RISC-V verification engineer.

Plain HTML and CSS with a few lines of JavaScript. No framework, no build dependencies, no external fonts
or trackers.

## Structure

```
src/                 site source
  index.html         the page
  404.html
  assets/css, js, img, docs (CV PDF)
build.py             copies src/ to dist/ and fills in the site URL
deploy/              nginx site template
DEPLOY.md            how to put it on a server
```

## Preview locally

```bash
python build.py https://preview.local
cd dist && python -m http.server 8000
```

Then open http://localhost:8000.
