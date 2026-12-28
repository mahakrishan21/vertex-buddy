# Fonts

- `jetbrains-mono-var-latin.woff2`: JetBrains Mono, SIL Open Font License (`OFL.txt`). In git.
- `switzer/switzer-var.woff2`: Switzer, by Indian Type Foundry, under the ITF Free Font License (`switzer/SWITZER-LICENSE.txt`).
  Used by the promo (`source/build/promo.mjs`). The licence allows use but not redistribution, so the folder is **not in git**.
  To get it on a new machine, download Switzer from https://www.fontshare.com/fonts/switzer and put the variable `woff2` and the
  licence text in `assets/fonts/switzer/`. Without the file the promo builds with Inter instead and says so in its build line.
