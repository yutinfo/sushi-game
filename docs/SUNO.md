# Suno prompt set — Neko Sushi journey

## วิธีใช้

คัดลอกชื่อเพลงและ Style prompt ของแต่ละฉากไปสร้างเป็น instrumental แล้วเลือกท่อนที่วนได้เนียน หาก Suno รองรับช่อง Lyrics ให้ใส่ `Instrumental only, no vocals` หรือเว้นว่าง ใช้ master เบาและนุ่ม เพื่อให้เสียงแตะและเสียงเสิร์ฟในเกมยังชัด

เอกลักษณ์ร่วมของทั้งชุดคือวลีห้าโน้ต **D–F#–A–E–D** เล่นช้า ๆ ด้วยเสียงระฆังไม้หรือโคโตะเบา ๆ เปลี่ยนคีย์และเครื่องดนตรีตามร้าน แต่รักษาวลีนี้ไว้ให้รู้สึกเป็นการเดินทางเดียวกัน ไม่มีการอ้างอิงศิลปินหรือเพลงที่มีลิขสิทธิ์

## 1. หมู่บ้านญี่ปุ่นยามเช้า

**Title:** First Rice of the Day

**Style prompt:** `Original instrumental game soundtrack, gentle Japanese village at sunrise, warm koto and soft wooden clacks, airy bamboo flute answering a five-note motif D–F#–A–E–D, rounded bass, sparse brushed percussion, cozy and hopeful, intimate small sushi shop, 82 BPM, major pentatonic color, no vocals, no dramatic build, even dynamics, seamless 8-bar loop, clean soft mix with room for game sound effects.`

## 2. ตลาดปลา

**Title:** Fresh Catch, Bright Morning

**Style prompt:** `Original instrumental game soundtrack for a lively Japanese fish market, nimble plucked shamisen and koto, light hand percussion like distant market activity, buoyant bass, the shared five-note motif D–F#–A–E–D carried by a bright wooden bell, playful but calm, 96 BPM, no crowd voices, no vocals, no cinematic hits, steady groove, seamless 8-bar loop, soft transients and restrained volume.`

## 3. คลองเกียวโตยามอาทิตย์ตก

**Title:** Lanterns Along the Canal

**Style prompt:** `Original instrumental game soundtrack, Kyoto canal at sunset, reflective koto arpeggios and breathy shakuhachi, warm low strings, tiny water-like chimes, shared five-note motif D–F#–A–E–D played slowly on a wooden bell, wistful yet comforting, 74 BPM, gentle harmonic movement, no vocals, no large swells, seamless 8-bar loop, quiet intimate mix.`

## 4. โตเกียวนีออน

**Title:** Neon Nigiri Nights

**Style prompt:** `Original instrumental cozy game soundtrack, Tokyo night street glowing with neon, mellow analog synth pulse blended with koto plucks and soft taiko rim taps, rounded bass, shared five-note motif D–F#–A–E–D in a glassy bell tone, relaxed city energy, 90 BPM, colorful but never aggressive, no vocals, no harsh drums, seamless 8-bar loop, controlled highs and soft mix.`

## 5. ฟูจิกลางหิมะ

**Title:** Snow on Mount Fuji

**Style prompt:** `Original instrumental game soundtrack, quiet snowy view of Mount Fuji, delicate celesta and koto, soft felt-piano chords, distant airy flute, shared five-note motif D–F#–A–E–D like falling snow, peaceful and clear, 68 BPM, sparse arrangement, no vocals, no dramatic orchestral rise, seamless 8-bar loop, gentle high frequencies and low listening level.`

## 6. โอมากาเสะบนดาดฟ้า

**Title:** Omakase Above the City

**Style prompt:** `Original instrumental game soundtrack for a rooftop omakase finale, elegant koto, muted piano and warm upright bass, a few refined bell accents, shared five-note motif D–F#–A–E–D in a graceful resolution, intimate celebratory confidence, 84 BPM, sophisticated and cozy, no vocals, no grand finale crash, seamless 8-bar loop, restrained dynamics and clean space for interface sounds.`

## เมนูหลัก

**Title:** A Little Place Called Neko

**Style prompt:** `Original instrumental menu theme for a cozy sushi game, welcoming koto and soft wooden bell introduce the shared five-note motif D–F#–A–E–D, gentle felt piano, warm bass and tiny brush taps, curious and homey, 76 BPM, simple memorable harmony, no vocals, no long intro, seamless 4-bar loop, quiet even mix, leave plenty of space for UI sounds.`

## เสียงชนะ

**Title:** The Last Perfect Plate

**Style prompt:** `Original short instrumental victory stinger for a cozy sushi game, a graceful three-second resolution of the shared five-note motif D–F#–A–E–D on koto and two soft serving-bell tones, warm major chord, satisfying but understated, no vocals, no percussion hit, no fade-in, short clean tail, gentle loudness, designed to play once after a successful service.`

## โน้ตสำหรับการทำลูป

- ขอ 8 bars สำหรับเพลงแต่ละด่าน และ 4 bars สำหรับเมนู ใช้ tempo คงที่ ไม่มี intro, outro หรือเสียงเอฟเฟกต์สุ่ม
- ให้โน้ตแรกและโน้ตสุดท้ายต่อกันได้ จัดการ reverb ให้ tail จบภายในจังหวะท้าย และทดลองวนหลายรอบเพื่อฟังรอยต่อ
- แยกเสียงทุ้มให้นุ่ม ลด transient ที่แหลม และมิกซ์เพลงให้เบากว่าเสียงเกม อย่าให้เมโลดี้แน่นจนบังเสียงแตะหรือเสียงเสิร์ฟ
- สติงเกอร์ชนะเล่นครั้งเดียว ไม่ต้องทำเป็นลูป และควรมี tail สั้นเพื่อไม่กลบเสียงตอบสนองถัดไป

## นำเสียงเข้าเกม

ตอนนี้เกมสร้างทำนองด้วย Web Audio ในเบราว์เซอร์ ไฟล์นี้เป็นชุดพรอมป์สำหรับผลิตเพลงภายหลัง หากมีไฟล์เพลงที่พร้อมใช้ ให้วางใน `dist/audio/` และแทรกตัวอย่างนี้ก่อนบรรทัดโหลด `music.js` ใน `dist/index.html`

```html
<script>
window.NEKO_TRACKS = [
  "audio/menu.mp3",
  "audio/village.mp3",
  "audio/market.mp3",
  "audio/kyoto.mp3",
  "audio/tokyo.mp3",
  "audio/fuji.mp3",
  "audio/rooftop.mp3"
]
</script>
```

ใช้ `null` สำหรับตำแหน่งที่ยังไม่มีไฟล์เพื่อให้เกมใช้ทำนองเดิม เสียงชนะเป็นเอฟเฟกต์แยกใน `dist/sound.js` จึงไม่ควรนำไปใส่ในรายการเพลงวน
