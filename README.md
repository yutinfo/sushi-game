# Neko Sushi · เส้นทางเชฟซูชิ

เกมทำซูชิภาษาไทยสำหรับมือถือและเดสก์ท็อป เล่นคนเดียวผ่านเบราว์เซอร์ มี 6 ร้าน 30 ด่าน 30 สูตร และ 90 ดาว

## วิธีเล่น

เลือกใบสั่งที่ต้องการทำ แตะหรือลากวัตถุดิบตามลำดับที่แสดงบนถาด ปัดตามคำแนะนำหรือใช้ปุ่มเครื่องมือ กดค้างเพื่อเบิร์นแล้วปล่อยในช่วงสีเขียว กดเสิร์ฟหรือลากจานไปยังใบสั่ง คุณสลับใบสั่งโดยไม่เสียงานที่ทำไว้ได้

| ด่าน | ร้าน | เทคนิค | วินาที |
| --- | --- | --- | --- |
| 1–5 | หมู่บ้านริมทะเล | นิกิริ | 60 |
| 6–10 | ตลาดปลา | ราดซอสและเบิร์นไฟ | 75 |
| 11–15 | คลองเกียวโต | พันสาหร่ายและใส่หน้า | 90 |
| 16–20 | โตเกียวนีออน | เกลี่ยข้าว ม้วน หั่น | 120 |
| 21–25 | ฟูจิหิมะ | พับกรวยและตกแต่ง | 150 |
| 26–30 | โอมากาเสะดาดฟ้า | จัดเซต 3–6 ชิ้น รับเงินเมื่อครบเซต | 180 |

ทำยอดถึงเป้าเพื่อปลดล็อกด่านถัดไป 2 ดาวต้องถึง 140% และ 3 ดาวต้องถึง 180% โดยไม่มีลูกค้ากลับก่อนหมดเวลา คอมโบ 3, 5, 10 และ 20 ชิ้นเพิ่มตัวคูณเป็น 1.2, 1.5, 2 และ 3 เท่า เลือกวัตถุดิบผิดหรือเสียลูกค้าจะรีเซ็ตคอมโบ

ฝึกได้ทุกสูตรในสมุดสูตรโดยไม่เสียเวลาและไม่ได้รับเหรียญ โหมดเล่นไม่สิ้นสุดจบเมื่อเสียลูกค้า 3 คน การบันทึกใช้ localStorage ของเบราว์เซอร์หลังจบรอบและซื้อของ ความคืบหน้าไม่ซิงก์ข้ามเครื่อง

## Development

Run `python3 -m http.server 8080 --directory dist` and open http://localhost:8080. Deploy the contents of dist as static files. No build, third-party runtime, or external art service is required.

Run `node --test` with Node 22+ for recipe and stage validation, simulated progress, order timing, upgrades and combo tests.

- `dist/recipes.js` defines the menus, unlock schedule and targets.
- `dist/engine.js` contains shift rules independent of rendering.
- `dist/game.js` connects the UI, gestures, clock and browser save.
- `dist/art.js` maps the original AI-assisted WebP sprite sheets. Recipe order matches the artwork atlas.
- `dist/music.js` and `dist/sound.js` synthesize local audio. See [Suno prompts and optional audio integration](docs/SUNO.md).
