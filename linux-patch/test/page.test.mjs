// Run with: node --test test/page.test.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'

const { wantsRtl, codeWantsRtl } = createRequire(import.meta.url)('../src/page.js')
const code = (text) => codeWantsRtl(text)

test('Persian that starts with a Persian letter reads right to left', () => {
  assert.equal(wantsRtl('قابلیت mods جدید و RTL'), true)
  assert.equal(wantsRtl('این خط فارسی است و کلمهٔ mod وسطش آمده است.'), true)
})

test('Persian that starts with a Latin word still reads right to left', () => {
  assert.equal(wantsRtl('README را به‌روز کردم و تست‌ها پاس شدند'), true)
  assert.equal(wantsRtl('Docker اول این بند آمده است'), true)
})

test('English with a Persian word stays left to right', () => {
  assert.equal(wantsRtl('The rule wants a mark here, as the word «گیت» shows.'), false)
})

test('text with no right-to-left letter is left alone', () => {
  assert.equal(wantsRtl('git push origin main'), false)
  assert.equal(wantsRtl('12:30 · 4 files'), false)
  assert.equal(wantsRtl(''), false)
})

test('Hebrew and Arabic count too', () => {
  assert.equal(wantsRtl('שלום עולם'), true)
  assert.equal(wantsRtl('مرحبا بالعالم'), true)
})

test('a leading number or punctuation does not decide', () => {
  assert.equal(wantsRtl('۱. گزارش هفتگی'), true)
  assert.equal(wantsRtl('2026-10-08 گزارش روزانه'), true)
})

test('words decide, not letters, since Latin words such as "message" are long', () => {
  assert.equal(wantsRtl('btw: آیا google message اوپن سورس نیست؟'), true)
  assert.equal(wantsRtl('Docker نصب'), true)
})

test('a third of the words in Persian is enough, as for the old marks rule; less is English', () => {
  assert.equal(wantsRtl('Docker و Redis'), true)
  assert.equal(wantsRtl('Run npm install در پوشه'), true)
  assert.equal(wantsRtl('Please check the گزارش file'), false)
  assert.equal(wantsRtl('fix: login در iOS'), false)
})

test('Persian punctuation marks a Persian sentence, even with a little Latin text around it', () => {
  assert.equal(wantsRtl('btw: آیا google message اوپن سورس نیست؟ Side chat'), true)
  assert.equal(wantsRtl('Docker، Redis و Caddy'), true)
})

test('quoted text does not count, in «», “” or ""', () => {
  assert.equal(wantsRtl('He asked «حالت چطوره؟» again'), false)
  assert.equal(wantsRtl('Rename «قابلیت ماد و نمایش راست به چپ» now'), false)
  assert.equal(wantsRtl('Session "قابلیت ماد و نمایش" was renamed'), false)
  assert.equal(wantsRtl('Save "draft" را بزن'), true)
})

// Code blocks: Persian prose in a fence, such as a message drafted to be copied, reads right to left;
// code that holds Persian keeps the app's left to right

test('a message drafted in a code block reads right to left', () => {
  assert.equal(code('سلام، وقت بخیر\n' +
    'دکمهٔ تماس دوباره برگشت و الان روی کارت محصول‌های بی‌قیمت هست.\n' +
    'استایلش هنوز توی تنظیمات WoodMart بود، ولی کدی که دکمه را می‌ساخت در Code Snippets نبود.\n' +
    'درخواست‌های /ajax-products-tabs/ از ساعت ۸:۲۴ تا ۸:۳۳ خطای ۵۰۰ دادند.\n' +
    'با تشکر'), true)
  assert.equal(code('سلام، این پیش‌نویس فقط یک خط است.'), true)
})

test('a drafted paragraph may open with a Latin name', () => {
  assert.equal(code('WoodMart ساعت ۱۴:۱۱ آپدیت شد و قالب دوباره سالم است.\nلطفاً یک بار دیگر صفحهٔ محصول را ببینید.'), true)
  assert.equal(code('سلام\nElementor ابزار تصویر محصول را دوباره ساخت.\nممنون'), true)
})

test('a Persian document shown as a code block reads right to left', () => {
  assert.equal(code('# راهنمای نصب\n\n\u200F`tools/install.sh` را با sudo اجرا کنید.\n' +
    '- \u200Fنسخهٔ اصلی در `/var/backups` می‌ماند.\n| \u200F`src/` | \u200Fمنبع وصله |'), true)
})

test('code that quotes Persian stays left to right', () => {
  assert.equal(code("def greet(name):\n    print('سلام ' + name)\n    return 'خوش آمدید'"), false)
  assert.equal(code('{\n  "نام": "علی",\n  "شهر": "تهران"\n}'), false)
  assert.equal(code('git commit -m "اصلاح دکمهٔ تماس"'), false)
  assert.equal(code('<string name="app_name">پیام‌ها</string>'), false)
})

test('code whose values are Persian stays left to right', () => {
  assert.equal(code('title: عنوان صفحه\ndescription: توضیح کوتاه دربارهٔ این صفحه'), false)
})

test('a Persian comment over a command stays left to right', () => {
  assert.equal(code('# نصب بسته‌ها\nnpm install'), false)
  assert.equal(code('# خواندن فایل ورودی\ndata = pd.read_csv(path, encoding=enc)\n# نوشتن خروجی\nwrite_output(data, path)'), false)
  assert.equal(code('sudo bash tools/install.sh\n[sudo] password for user: گذرواژه'), false)
})

test('a code block with no Persian is left alone', () => {
  assert.equal(code('git status'), false)
  assert.equal(code(''), false)
  assert.equal(code('\u200F`src/`'), false)
})

test('code whose Persian sits on lines of its own between lines of code stays left to right', () => {
  assert.equal(code("cat > notes.md <<'EOF'\nسلام، این متن فارسی است.\nخط دوم هم فارسی است.\nEOF"), false)
  assert.equal(code('MESSAGE = """\nسلام\nبه سرویس ما خوش آمدید\n"""\nprint(MESSAGE)'), false)
  assert.equal(code('const text = `\nسلام\nخوش آمدید\n`\nshow(text)'), false)
  assert.equal(code('<div class="notice">\nسلام\nمتن اطلاعیه در اینجا می‌آید\nو خط دوم آن\n</div>'), false)
  assert.equal(code('git commit -m "اصلاح دکمهٔ تماس\n\nدکمه دوباره برمی‌گشت چون کد در Code Snippets نبود."'), false)
})

test('a drafted message may hold a link or an English line of its own', () => {
  assert.equal(code('سلام، لینک صفحهٔ محصول:\nhttps://example.com/product/123?ref=mail\nلطفاً بررسی کنید.'), true)
  assert.equal(code('سلام\nPlease find the details below.\nمتن فارسی پیام اینجاست.\nممنون'), true)
})
