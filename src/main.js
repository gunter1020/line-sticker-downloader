const fs = require('fs');
const path = require('path');
const fetch = require('cross-fetch');

// 支援直接貼商店網址或只輸入 ID
const input = process.argv[2] || '';
const productId = (input.match(/(?:stickershop|emojishop)\/product\/([0-9a-f]+)/i) || [])[1] || input;

if (!productId) {
  throw new Error('Please input product sticker / emoji id');
}

// 貼圖 ID 為純數字；表情貼 ID 為 24 碼十六進位
let type;
if (/^[0-9]+$/.test(productId)) {
  type = 'sticker';
} else if (/^[0-9a-f]{24}$/i.test(productId)) {
  type = 'emoji';
} else {
  throw new Error(`Invalid product id: ${productId}`);
}

const option = {
  headers: {
    'Accept': 'text/html',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98.0.4758.82 Safari/537.36',
  }
};

const config = {
  sticker: {
    pageUrl: `https://store.line.me/stickershop/product/${productId}/zh-Hant`,
    regex: /https:\/\/stickershop\.line-scdn\.net\/stickershop\/v1\/sticker\/([0-9]+)\/android\/sticker\.png/g,
    fileName: (match) => `${match[1]}.png`,
  },
  emoji: {
    pageUrl: `https://store.line.me/emojishop/product/${productId}/zh-Hant`,
    // NNN.png 為靜態圖，NNN_animation.png 為動態圖（APNG，僅動態表情貼才有）
    regex: new RegExp(`https://stickershop\\.line-scdn\\.net/sticonshop/v1/sticon/${productId}/iPhone/([0-9]+(?:_animation)?)\\.png`, 'g'),
    fileName: (match) => `${match[1]}.png`,
  },
}[type];

const basePath = path.join(__dirname, '../', 'sticker', productId);

const main = async () => {
  const res = await fetch(config.pageUrl, option);
  if (!res.ok) {
    throw new Error(`Failed to fetch product page (${res.status}): ${config.pageUrl}`);
  }

  const html = await res.text();
  const targets = new Map();
  for (const match of html.matchAll(config.regex)) {
    targets.set(match[0], config.fileName(match));
  }

  if (targets.size === 0) {
    throw new Error(`No ${type} images found: ${config.pageUrl}`);
  }

  fs.mkdirSync(basePath, { recursive: true });

  await Promise.all([...targets].map(async ([url, fileName]) => {
    const imgRes = await fetch(url);
    if (!imgRes.ok) {
      console.warn(`Skip ${fileName} (${imgRes.status})`);
      return;
    }
    fs.writeFileSync(path.join(basePath, fileName), await imgRes.buffer());
  }));

  console.log(`Downloaded ${targets.size} ${type} image(s) to ${basePath}`);
};

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
