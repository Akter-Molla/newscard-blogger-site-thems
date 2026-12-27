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

## ৪. ফ্রি সীমা ও প্রিমিয়াম চালু করা (Cloudflare)
1. Workers & Pages → Worker তৈরি (বা আগেরটি খুলুন) → Edit code → `cloudflare-worker.js` পেস্ট।
2. কোডে `ALLOWED`-এ ব্লগের ঠিকানা দিন (শেষে `/` নয়) → Deploy।
3. Storage & Databases → KV → নতুন namespace (যেমন `newscard`)।
4. Worker → Bindings → KV namespace যোগ করুন, Variable name: `QUOTA`।
5. Worker → Settings → Variables and Secrets → Secret `SALT` (লম্বা এলোমেলো লেখা)।
6. থিমের `NC_CONFIG`-এ `api`-তে Worker URL দিন।

### গ্রাহককে প্রিমিয়াম দেওয়া
টাকা পাওয়ার পর KV namespace-এ একটি entry যোগ করুন:
- Key: `key:NC-7F3K-92QX` (প্রত্যেকের আলাদা, অনুমান করা কঠিন; বড় হাতের অক্ষর)
- Value: মেয়াদ শেষের তারিখ, যেমন `2027-01-31`

গ্রাহককে `NC-7F3K-92QX` দিন। বাতিল করতে entry মুছুন। ডিভাইস বদলালে `dev:NC-7F3K-92QX` মুছুন।

### সীমাবদ্ধতা
- মোবাইল ইন্টারনেটে অনেকের IP একই হতে পারে, তাই নতুন কেউ সীমা শেষ দেখতে পারে। IP বদলালে আবার ৩টি পাওয়া যায়।
- কার্ড ব্রাউজারেই তৈরি হয়, তাই কোড জানা কেউ সীমা এড়াতে পারে। সাধারণ ব্যবহারকারীর জন্য এটি যথেষ্ট।
- KV সামান্য দেরিতে হালনাগাদ হয়, তাই দ্রুত পরপর অনুরোধে দু-একটি বেশি যেতে পারে।

## ৫. বিজ্ঞাপন বসানো
Blogger → Layout-এ চারটি জায়গা আছে: Ad - Header, Ad - Below templates, Ad - Below editor, Ad - Footer।
যেটিতে বিজ্ঞাপন চান সেখানে Add a Gadget → HTML/JavaScript (বা AdSense) দিয়ে কোড বসান। খালি জায়গা সাইটে দেখা যায় না।
বিজ্ঞাপন ডাউনলোড বাটন ও ক্যানভাসের গা ঘেঁষে রাখা হয়নি, যাতে ভুল ক্লিক না হয়।

## ৬. টেমপ্লেট ক্যাটাগরি
`templates/index.json`-এ প্রতিটি টেমপ্লেটে `"category": "সংবাদ"` দিলে হোমে ফিল্টার বাটন আসে।
