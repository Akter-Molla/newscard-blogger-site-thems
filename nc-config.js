/* সাইটের সেটিংস: দাম, নম্বর, ফ্রি সীমা। বদলে Commit করলেই হবে। */
Object.assign(window.NC_CONFIG,{
  // "নতুন ডিজাইন" সেকশন: 'টেমপ্লেট-id':'যোগ করার তারিখ' (১৪ দিন দেখাবে)
  fresh:{'band-navy':'2026-12-27','ribbon-red':'2026-12-27','side-dark':'2026-12-27','side-teal':'2026-12-27'},
  // সংগঠনের ফ্রেম। লিংক: সাইট/#/editor/frame-org-<id>
  // স্বচ্ছ PNG ফ্রেম থাকলে যোগ করুন: frame:'org/shibir.png' (1080×1350)
  // লোগো আগে থেকে বসাতে: logo:'org/shibir-logo.png'
  orgs:[
    {id:'shibir',name:'বাংলাদেশ ইসলামী ছাত্রশিবির',event:'সদস্য সম্মেলন ২০২৭',logo:'org/shibir-logo.png',colors:['#0b6b47','#033222','#ffd166']}
  ],
  limit:3,       // ফ্রি কার্ডের সংখ্যা
  freeMarked:10, // ফ্রি সীমার পরে জলছাপসহ আর কয়টি
  web3key:'0b2afe7a-83f2-402a-8efb-bd35b1e9d067',   // web3forms.com থেকে পাওয়া Access Key (মেইল যাওয়ার জন্য)
  licenseUrl:'', // ২ ডিভাইস সীমার জন্য Google Apps Script-এর /exec লিংক
  afterLimit:'watermark',
  price:'৳৯৯ / মাস',      // যেমন: '৳২০০ / মাস'
  whatsapp:'8801822922882',   // যেমন: '8801XXXXXXXXX'
  contact:'aktericclgstore@gmail.com',   // কন্টাক্ট ফর্মের মেইল (FormSubmit)
  plans:{1:'৳৯৯',3:'৳১৯৯',6:'৳৩৯৯',12:'৳৭৯৯'},   // প্যাকেজের দাম, যেমন 3:'৳৫০০'
  payinfo:'নগদ: 01822922882\nবিকাশ: 01966986335\nরকেট: 019258934136'     // যেমন: 'বিকাশ/নগদ: 01XXXXXXXXX (Send Money)'
});
