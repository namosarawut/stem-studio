// เพิ่มเพลง ตั้งราคา และใส่ช่องทางติดต่อที่ไฟล์นี้ไฟล์เดียว
const SHOP = {
  contactName: "LINE ID: bakkika",
  contactUrl: "https://line.me/ti/p/~bakkika",
};
// price: ใส่ตัวเลขบาท หรือ null ถ้ายังไม่ตั้งราคา
// style, key, preview (ไฟล์เสียงตัวอย่าง) ไม่ใส่ก็ได้
// tracks: แทร็กที่ลูกค้าได้ extra: ไฟล์อื่นที่แถม note: เรื่องที่ลูกค้าควรรู้ก่อนซื้อ
// wave: รูปคลื่นของเพลง ตัวละหนึ่งแท่ง ไล่จากเบา 0-9 ไปดัง a-z ไม่ใส่ก็ได้
// words: คำค้นเพิ่ม เช่นชื่ออังกฤษหรือคำที่คนชอบพิมพ์ผิด
const SONGS = [
  { id: "green-yellow-red", title: "เขียว เหลือง แดง", artist: "PUN, THE TOYS", bpm: 138, len: "3:25", 
    tracks: ["ร้อง", "เสียงฮัม + ฮุกสุดท้าย", "กลอง", "เบส", "กีตาร์", "เปียโน", "ดนตรีอื่นๆ", "คลิก", "คิวนับ"],
    extra: "WAV 24-bit แยกไฟล์ และ tempo.mid",
    price: 150, wave: "2489988ba9988b9ouprnvmmrnnprtpuqrtqnmsorstgjkgigghhgijhjvxuuyssluorvrtvsrtvsotosqztpqoppqfjnjnqmrovnqtnjppoprssupoovgornoquomllkjkkgjiijjswuvqwtrtqtsxtwyvvxutluosvipvtqsvursqsqyuuwstuuoqupsvtp73000000", words: "get high ปัน เดอะทอยส์ ทอย" },
  { id: "if-you-really-love-me", title: "ถ้าเธอรักฉันจริง", artist: "Three Man Down", bpm: 85, len: "4:28",
    tracks: ["เสียงร้องตอนต้น", "ร้องนำ", "คอรัส", "กลอง", "เบส", "กีตาร์", "เปียโน", "ดนตรีอื่นๆ", "คลิก", "คิวนับ"],
    extra: "WAV 24-bit แยกไฟล์ และ tempo.mid",
    price: 150, wave: "000333244323423324343320056545554584456136heeafbfishefdglxtosrrtrqqsotprprro8adgb9hefaibgceeowuosprrrosrrrqrotvvqrtwusryqquqvttwusnonooqrnrornnqroohdfgienosorpptworqoqprqsovpspqvvutrvvurzsrtqtsustnd20", words: "ทรีแมนดาวน์ ทรีแมน tmd" },
  { id: "this-far", title: "ปลายความฝัน", artist: "Slapkiss", bpm: "66-68", len: "4:48",
    tracks: ["ร้องนำ", "คอรัส", "กลอง", "เบส", "กีตาร์", "เปียโน", "ดนตรีอื่นๆ", "คลิก", "คิวนับ"],
    extra: "WAV 24-bit แยกไฟล์ และ tempo.mid ที่ตามความเร็วซึ่งเปลี่ยนกลางเพลง",
    price: 150, wave: "005a9b9a897898aaa8a9a6233434524333545543536cbcb8accdcfdfihjihhghimihjijhhfff4bnnnpqnnlnlbcbabaccbeeddegghgglokmmlmpkomvvkmnpsnrpsoafjkrmknprmrnwqnqpqppsstvsi76986789bpnnqvtprrwtstxzurrrpmc400332222000", words: "this far สแลปคิส สแลป" },
  { id: "der", title: "เด๋อ", artist: "โจอี้ ภูวศิษฐ์", bpm: 60, len: "4:27",
    tracks: ["ร้องนำ", "คอรัส", "กลอง", "เบส", "กีตาร์", "เปียโน", "ดนตรีอื่นๆ", "คลิก", "คิวนับ"],
    extra: "WAV 24-bit แยกไฟล์ และ tempo.mid",
    price: 150, wave: "00157ipmpelehcchd8icdhfblgcjkejhfkhdnd9jh9kjejhekemolinmllkgopqqprttrsttrtosttrtnrvuuvuwwmxumqqqqrrtjmqnknmqonmqstoplpooppnsqtvornrkllmsputvvxttsuptutrvrttvttoquuuwvwxvxwuvyztupruuliuswvtxwyvssomk7410", words: "joey phuwasit der เดอ" },
];
