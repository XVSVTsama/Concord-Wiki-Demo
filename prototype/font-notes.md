# NORTH font assets

All fonts are served locally as WOFF2. Font sources and OFL files are pinned to Google Fonts commit `ff5f6bca9517e1875f133deba6cc680c1212a936`; source links below use that revision. FontTools 4.69.1 and Brotli 1.2.1 subset the combined corpus: 501 Markdown docs, 9 prototype page HTML files, 4 theme HTML files, and 6 theme JavaScript files. The code viewer refinement adds no new corpus characters, so the font bytes and hashes remain valid.

The current corpus contains 984 distinct Unicode codepoints. The checked CJK, Han, kana, and fullwidth ranges contain 807 distinct codepoints; both Noto SC assets include all 807 across docs and UI text. Their corpus glyph gaps are U+2304, U+2315, and U+2726, which fall through to generic system fonts. DM Sans has no Cyrillic glyphs and Playfair Display has incomplete Cyrillic coverage. The OFL Noto Sans and Noto Serif fallback subsets include all 64 basic Russian letters U+0410–U+044F plus Ё/ё. Characters outside the current subsets use the generic system fallback until assets are refreshed for new text.

The full variable SC TTF sources were subset to the expanded corpus, producing 641,984 bytes total for the two SC WOFF2 files instead of shipping the 42,897,812-byte pair of upstream TTFs. All eight WOFF2 files total 1,102,348 bytes.

## Font files

| CSS family | Local WOFF2 | Weight range | Output bytes | Output SHA-256 | Pinned Google Fonts source (upstream bytes; SHA-256) |
|---|---|---:|---:|---|---|
| DM Sans | `theme-north/assets/fonts/dm-sans.woff2` | 100–1000 | 50,828 | `5265345416a79fee9b55fc881accf7b826dc43163df784b186ea7b2d14bd7636` | [DMSans[opsz,wght].ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dmsans/DMSans%5Bopsz%2Cwght%5D.ttf) (240,164; `8cd08d97e89c24d0aa92edd2f0f4c8ee6195eee9b7c9f154865a58b02f0c1c0d`) |
| DM Mono | `theme-north/assets/fonts/dm-mono-regular.woff2` | 400 | 11,332 | `51b66b4b031507dd2d4d1be9abe4f53d19208db16bcec5f5a928a91f0b54c166` | [DMMono-Regular.ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dmmono/DMMono-Regular.ttf) (49,744; `55b4c98f123daebb3ed27947ba47b2af00554fc6284d639a540bcef5e6258ad2`) |
| DM Mono | `theme-north/assets/fonts/dm-mono-medium.woff2` | 500 | 11,472 | `c487b51f7f567adccec46715e197adc7458d3c514e94d951ef9a930a6f15e409` | [DMMono-Medium.ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dmmono/DMMono-Medium.ttf) (50,360; `fd327daf461db87b44a87def475d251bf03b997f7c07d9680592d75dbbfaad0b`) |
| Playfair Display | `theme-north/assets/fonts/playfair-display.woff2` | 400–900 | 53,612 | `94d85763f9f0fa108324ce07d1065f3d1b887a4dfb3d8a4a645ae41adcfc3625` | [PlayfairDisplay[wght].ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf) (300,724; `c40f2293766a503bc70cce9e512ef844a4ccb7cbcde792fe2ea31d191917d8d6`) |
| Noto Sans SC | `theme-north/assets/fonts/noto-sans-sc.woff2` | 100–900 | 278,516 | `62670406f6180b9ac44686e1d626b5d8bea354bb4f6cf4f9d50cbed832f235fc` | [NotoSansSC[wght].ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) (17,772,300; `a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da`) |
| Noto Serif SC | `theme-north/assets/fonts/noto-serif-sc.woff2` | 200–900 | 363,468 | `a366863bf25f5d9b58958dfb7ed6145afeea6b962576d3efe90fcaf93aba0508` | [NotoSerifSC[wght].ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf) (25,125,512; `050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9`) |
| Noto Sans | `theme-north/assets/fonts/noto-sans.woff2` | 100–900 | 150,256 | `c381db0370c5aac1df262b3562b721f6129d21f9f2bba4a1dc79296610ed9725` | [NotoSans[wdth,wght].ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notosans/NotoSans%5Bwdth%2Cwght%5D.ttf) (2,049,096; `bfb7bb691513f12e734dc346c03a03f784912432d7e3fa8e56efcf906fe86b3d`) |
| Noto Serif | `theme-north/assets/fonts/noto-serif.woff2` | 100–900 | 182,864 | `231cd3ec369b68d5fa25a67f54602941902f0ddc0b82ccfbf5267523f58f968a` | [NotoSerif[wdth,wght].ttf](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notoserif/NotoSerif%5Bwdth%2Cwght%5D.ttf) (1,887,192; `4d8e6761424656867019081a1a01336f3cb086982682698714054fc33f782713`) |

## Local OFL files

Each source family’s unmodified upstream OFL.txt is included under `theme-north/assets/fonts/licenses/`.

| Local license | Pinned upstream source | Bytes | SHA-256 |
|---|---|---:|---|
| `OFL-DM-Sans.txt` | [dmsans/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dmsans/OFL.txt) | 4,482 | `9af36190332437f5ecd09974de43c1f7c77a310a996cdd8ceb25628b458840e1` |
| `OFL-DM-Mono.txt` | [dmmono/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dmmono/OFL.txt) | 4,484 | `2bada5ea45c3c63b7f1ea1f88ce9672c9e4f0c42b2c3b7378949084fe55a3066` |
| `OFL-Playfair-Display.txt` | [playfairdisplay/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/playfairdisplay/OFL.txt) | 4,449 | `566be814f8e96e93dfa16101331557eb6b5467e9e03f627c0910fe93ca12300e` |
| `OFL-Noto-Sans-SC.txt` | [notosanssc/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notosanssc/OFL.txt) | 4,388 | `1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9` |
| `OFL-Noto-Serif-SC.txt` | [notoserifsc/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notoserifsc/OFL.txt) | 4,350 | `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6` |
| `OFL-Noto-Sans.txt` | [notosans/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notosans/OFL.txt) | 4,396 | `cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a` |
| `OFL-Noto-Serif.txt` | [notoserif/OFL.txt](https://raw.githubusercontent.com/google/fonts/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/notoserif/OFL.txt) | 4,396 | `cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a` |

The CSS uses only relative URLs (`../fonts/*.woff2`) and `font-display: swap`; it contains no external font request.

## Refreshing the subsets

Run `python3 prototype/refresh_fonts.py --plan` to inspect the corpus and pinned source hashes without writing. With FontTools 4.69.1 and Brotli 1.2.1 available, run `python3 prototype/refresh_fonts.py --write` to regenerate all eight WOFF2 assets. The helper fetches the pinned Google Fonts revision into the user cache by default and verifies every source SHA-256; pass `--cache-dir PATH --offline` to use a prefilled TTF cache. It stages and validates all outputs before replacing the local WOFF2 files.
