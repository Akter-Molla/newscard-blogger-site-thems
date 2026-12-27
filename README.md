# নিউজ ফটো কার্ড মেকার — ব্লগার থিম

## ১. থিম বসানো
Blogger → Theme → Customize-এর পাশের তীর → Backup (আগের থিম রাখুন) → Edit HTML → সব মুছে `newscard-theme.xml`-এর কোড পেস্ট → Save।
GitHub সেট না করলেও ৩টি ডেমো টেমপ্লেট চলবে।

## ২. GitHub রিপো
`github-repo` ফোল্ডারের ভেতরের `templates/` ও `assets/` public রিপোর মূল জায়গায় রাখুন।
থিমে `NC_CONFIG` খুঁজে `user`, `repo`, `branch` বসান।

## ৩. নতুন টেমপ্লেট যোগ
1. `templates/`-এ একটি JSON ফাইল রাখুন (বিদ্যমান ফাইল কপি করে বদলানো সহজ)।
2. `templates/index.json`-এ `id`, `name`, `file` যোগ করুন। চাইলে `thumbnail` (যেমন `assets/thumb.jpg`)।

### লেয়ার (উপরেরটি আগে আঁকা হয়)
| type | কাজ | প্রধান প্রপার্টি |
|---|---|---|
| rect | রঙের বাক্স | x y w h, fill বা gradient, radius, opacity |
| image | ছবি | x y w h, src, circle, radius, fit (`contain`) |
| logo | ব্যবহারকারীর লোগো | x y w h, src (ডিফল্ট) |
| text | লেখা | x y w h size color font weight align lineHeight shadow stroke bg |

- `"locked": true` দিলে ব্যবহারকারী সরাতে বা বদলাতে পারবে না।
- `"role": "headline"` লেখাটিতে লিংক থেকে আনা শিরোনাম বসে।
- লেখায় `{date}` দিলে আজকের বাংলা তারিখ বসে।
- `h` দিলে লম্বা লেখা নিজে থেকে ছোট হয়ে বাক্সে আঁটে।

### Photoshop/Canva ফ্রেম ব্যবহার
ছবির জায়গা ফাঁকা (transparent) রেখে PNG বানিয়ে `assets/frame.png`-এ রাখুন, তারপর ছবির লেয়ারের ঠিক পরে:

    { "type": "image", "id": "frame", "src": "assets/frame.png", "x": 0, "y": 0, "w": 1080, "h": 1080, "locked": true }

## ৪. লিংক থেকে খবর (ঐচ্ছিক)
Cloudflare → Workers → নতুন Worker → `cloudflare-worker.js` পেস্ট → `ALLOWED`-এ সাইটের ঠিকানা দিন → Deploy।
Worker URL থিমের `proxy`-তে বসান। না বসালে এই বাক্সটি দেখাবে না।
`Origin` যাচাই ব্রাউজার থেকে অন্য সাইটের ব্যবহার আটকায়, তবে পূর্ণ নিরাপত্তা নয়।

## ৫. বিজ্ঞাপন বসানো
Blogger → Layout-এ চারটি জায়গা আছে: Ad - Header, Ad - Below templates, Ad - Below editor, Ad - Footer।
যেটিতে বিজ্ঞাপন চান সেখানে Add a Gadget → HTML/JavaScript (বা AdSense) দিয়ে কোড বসান। খালি জায়গা সাইটে দেখা যায় না।
বিজ্ঞাপন ডাউনলোড বাটন ও ক্যানভাসের গা ঘেঁষে রাখা হয়নি, যাতে ভুল ক্লিক না হয়।

## ৬. টেমপ্লেট ক্যাটাগরি
`templates/index.json`-এ প্রতিটি টেমপ্লেটে `"category": "সংবাদ"` দিলে হোমে ফিল্টার বাটন আসে।
