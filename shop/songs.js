// เพิ่มเพลง ตั้งราคา และใส่ช่องทางติดต่อที่ไฟล์นี้ไฟล์เดียว
const SHOP = {
  contactName: "",   // เช่น "LINE"
  contactUrl: "",    // เช่น "https://line.me/ti/p/~xxxx"
};
// price: ใส่ตัวเลขบาท หรือ null ถ้ายังไม่ตั้งราคา
// style, key, preview (ไฟล์เสียงตัวอย่าง) ไม่ใส่ก็ได้
// words: คำค้นเพิ่ม เช่นชื่ออังกฤษหรือคำที่คนชอบพิมพ์ผิด
const SONGS = [
  { id: "green-yellow-red", title: "เขียว เหลือง แดง", artist: "PUN, THE TOYS", bpm: 138, len: "3:25", tracks: 9, price: null, words: "get high ปัน เดอะทอยส์ ทอย" },
];
