# line-sticker-downloader

## User Manual

- Target sticker url: <https://store.line.me/stickershop/product/14434387>
- Download path: `{your_repo_dir}/sticker/14434387`

### STEP 1: Clone repo

```bash
git clone git@github.com:gunter1020/line-sticker-downloader.git
```

### STEP 2: Install npm package

```bash
npm install
```

### STEP 3: Get product number

- Sticker（貼圖）: product number is digits
  - Example url: <https://store.line.me/stickershop/product/14434387>
  - product number is `14434387`
- Emoji（表情貼）: product number is a 24-char hex string
  - Example url: <https://store.line.me/emojishop/product/6124aa4ae72c607c18108562>
  - product number is `6124aa4ae72c607c18108562`

### STEP 4: Download

The type (sticker / emoji) is detected from the product number. You can also pass the full store url.

```bash
npm run download 14434387
npm run download 6124aa4ae72c607c18108562
npm run download https://store.line.me/emojishop/product/6124aa4ae72c607c18108562/zh-Hant
```

### STEP 5: Enjoy

- Download path: `{your_repo_dir}/sticker/{product_number}`
- Emoji files: `001.png` is the static image; animated emoji also get `001_animation.png` (APNG)
