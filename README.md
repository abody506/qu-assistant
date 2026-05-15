# مساعد الطالب - الكلية التطبيقية | جامعة القصيم
## Student Assistant - Applied College | Qassim University

نظام مساعد ذكي للطلاب مبني على DeepSeek AI عبر OpenRouter.

---

## 🚀 النشر على Vercel

### 1. رفع المشروع على GitHub
```bash
git init
git add .
git commit -m "Initial commit - QU Student Assistant"
git remote add origin https://github.com/YOUR_USERNAME/qu-assistant.git
git push -u origin main
```

### 2. النشر على Vercel
1. اذهب إلى [vercel.com](https://vercel.com) وسجّل دخول
2. اضغط **"New Project"** واستورد المستودع من GitHub
3. في قسم **Environment Variables** أضف:
   - `OPENROUTER_API_KEY` = مفتاح API الخاص بك من [openrouter.ai](https://openrouter.ai)
4. اضغط **Deploy**

### 3. الحصول على مفتاح OpenRouter
1. اذهب إلى [openrouter.ai](https://openrouter.ai)
2. أنشئ حساباً وانتقل إلى **API Keys**
3. أنشئ مفتاحاً جديداً وانسخه
4. ضعه في متغير البيئة `OPENROUTER_API_KEY` في Vercel

---

## ✨ المميزات

- 🎤 **مايكروفون دائم** - يعمل على الكمبيوتر والجوال
- 🗣️ **كشف اللهجة** - يتعرف على اللهجة السعودية والمصرية والخليجية
- 🔊 **صوت عربي** - يرد بصوت عربي أصيل
- 🌐 **ثنائي اللغة** - عربي وإنجليزي
- 🤖 **DeepSeek AI** - مدعوم بنموذج DeepSeek عبر OpenRouter
- 📱 **متجاوب** - يعمل على جميع الأجهزة
- ☁️ **سحابي** - مستضاف على Vercel

---

## 🛠️ التطوير المحلي

```bash
npm install
# أضف OPENROUTER_API_KEY في ملف .env.local
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000)
