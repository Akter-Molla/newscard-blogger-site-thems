/* সাইটের সেটিংস: দাম, নম্বর, ফ্রি সীমা। বদলে Commit করলেই হবে। */
Object.assign(window.NC_CONFIG,{
  // "নতুন ডিজাইন" সেকশন: 'টেমপ্লেট-id':'যোগ করার তারিখ' (১৪ দিন দেখাবে)
  fresh:{'band-navy':'2026-12-27','ribbon-red':'2026-12-27','side-dark':'2026-12-27','side-teal':'2026-12-27'},
  // সংগঠনের ফ্রেম। লিংক: সাইট/#/editor/frame-org-<id>
  // স্বচ্ছ PNG ফ্রেম থাকলে যোগ করুন: frame:'org/shibir.png' (1080×1350)
  // লোগো আগে থেকে বসাতে: logo:'ফাইলের পাথ'
  orgs:[
    {id:'shibir',name:'বাংলাদেশ ইসলামী ছাত্রশিবির',event:'সদস্য সম্মেলন ২০২৭',logo:'org/shibir-logo.png.png',colors:['#0b6b47','#033222','#ffd166']},
    {id:'jamaat',name:'বাংলাদেশ জামায়াতে ইসলামী',event:'শুভেচ্ছা ও অভিনন্দন',logo:'Bangladesh_Jamaat-e-Islami_Emblem.svg.webp',colors:['#0b6b47','#033222','#ffd166']},
    {id:'bnp',name:'বাংলাদেশ জাতীয়তাবাদী দল (বিএনপি)',event:'শুভেচ্ছা ও অভিনন্দন',logo:'BNP.png.png',colors:['#a50f1d','#4a050b','#ffd166']},
    {id:'chhatradal',name:'বাংলাদেশ জাতীয়তাবাদী ছাত্রদল',event:'শুভেচ্ছা ও অভিনন্দন',logo:'org/chhatradal.png',colors:['#12408c','#071b3d','#ffd166']},
    {id:'ncp',name:'জাতীয় নাগরিক পার্টি (এনসিপি)',event:'শুভেচ্ছা ও অভিনন্দন',logo:'জাতীয়_নাগরিক_পার্টির_লোগো.svg.png',colors:['#0f6b6b','#053434','#ffd166']},
    {id:'chhatrashakti',name:'জাতীয় ছাত্রশক্তি',event:'শুভেচ্ছা ও অভিনন্দন',logo:'org/chhatrashakti.png',colors:['#0f6b6b','#053434','#ffd166']},
    {id:'andolan',name:'ইসলামী আন্দোলন বাংলাদেশ',event:'শুভেচ্ছা ও অভিনন্দন',logo:'org/andolan.png',colors:['#0b6b47','#033222','#ffd166']},
    {id:'chhatraandolan',name:'ইসলামী ছাত্র আন্দোলন বাংলাদেশ',event:'শুভেচ্ছা ও অভিনন্দন',logo:'org/chhatraandolan.png',colors:['#0b6b47','#033222','#ffd166']},
    {id:'chhatraunion',name:'বাংলাদেশ ছাত্র ইউনিয়ন',event:'শুভেচ্ছা ও অভিনন্দন',logo:'org/chhatraunion.png',colors:['#a50f1d','#4a050b','#ffd166']},
    {id:'odhikar',name:'বাংলাদেশ ছাত্র অধিকার পরিষদ',event:'শুভেচ্ছা ও অভিনন্দন',logo:'org/odhikar.png',colors:['#12408c','#071b3d','#ffd166']}
  ],
  // EmailJS: অর্ডার, কন্টাক্ট ও চ্যাটবটের মেইল। formTemplate-এ দ্বিতীয় টেমপ্লেটের আইডি বসান
 emailjs:{service:'service_ovw06wt',formTemplate:'অর্ডার_টেমপ্লেটের_আইডি',publicKey:'_VcXtrbGkqcueCYyZ'},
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
