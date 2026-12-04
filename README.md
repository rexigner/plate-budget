# Plate & Budget — Telegram Mini App

A budget-first meal planner and grocery shopping app for Belarus, built as a Telegram Mini App.

## Features

- **Budget-first planning**: Set weekly budget in BYN, number of people, and days (3/5/7)
- **Allergy & diet filters**: Gluten, lactose, eggs, nuts, fish, pork, mushrooms, vegetarian, halal
- **Belarusian cuisine**: Draniki, borscht, syrniki, buckwheat, machanka, kolduny, and more
- **Mobile-first UI**: Beetroot accent color, serif hero font, light/dark mode
- **Telegram WebApp**: Haptics, expand, sendData to bot
- **Budget tracking**: Visual progress bar, auto-suggests cheaper meals if over budget
- **Shopping list**: Tickable items, send to shopper via Telegram

## Files

| File | Purpose |
|------|---------|
| `index.html` | Three-screen mini app HTML |
| `style.css` | Mobile-first CSS with beetroot theme |
| `app.js` | App logic, meal planning, Telegram integration |
| `README.md` | This file |

## Deploying as a Telegram Mini App

### 1. Host the files

Upload `index.html`, `style.css`, and `app.js` to any HTTPS hosting (GitHub Pages, Netlify, Vercel, or your own server).

### 2. Create the bot

1. Open Telegram and message [@BotFather](https://t.me/botfather)
2. Send `/newbot` and follow the prompts to create your bot
3. Copy the bot token

### 3. Enable Mini App

1. Message @BotFather and select your bot
2. Send `/newapp`
3. Choose your bot
4. Enter the app name: `Plate & Budget`
5. Enter the description: `Budget-first meal planner for Belarus`
6. Enter the short name: `platebudget`
7. Enter the URL: `https://your-domain.com/index.html` (your hosted URL)
8. Upload an icon (beetroot-themed recommended)

### 4. Share

The mini app will be available at `t.me/your_bot_name/app` or via `t.me/your_bot_name?startapp=platebudget`

## Important Notes

- **Prices are placeholders**: Current prices are estimated BYN values per serving. Real prices from Euroopt, Green, Hippo, Kopeeshka need to be integrated (no public API exists yet — see `checkprice.valkos.by` for manual tracking).
- **Allergy disclaimer**: Filters are based on listed ingredients only. App warns users to check product labels.
- **No public store API**: Belarusian grocery stores don't offer public price APIs. For MVP, use manual data or web scraping.

## Tech Stack

- HTML5 + CSS3 + vanilla JavaScript (no build step)
- Telegram WebApp SDK
- Mobile-responsive design
- Light/dark theme support

## License

MIT