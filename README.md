# قيمة — Qeema

> منصة تمويل ذكية تُجري مزاداً عكسياً بين البنوك للحصول على أفضل نسبة فائدة لك

---

## نظرة عامة

**قيمة (Qeema)** تطبيق موبايل مبني بـ Expo / React Native يستهدف السوق السعودي. بدلاً من أن تتجول بين البنوك بحثاً عن أفضل عرض تمويل، تُدخل بياناتك مرة واحدة وتترك البنوك تتنافس في مزاد عكسي مباشر لتقديم أدنى نسبة فائدة.

---

## الفكرة الجوهرية

```
المستخدم يطلب تمويل  →  البنوك تتنافس  →  المستخدم يختار أفضل عرض
```

بدلاً من APR معياري **5.84%**، ينتهي المزاد عند **~3.12%** — فارق حقيقي على مدى 60 شهراً.

---

## مسار الشاشات

```
Splash → Onboarding → Login (Face ID)
  → Home → Loan Request → Open Banking
  → Financial Analysis → Pre-Offer
  → Auction (مزاد مباشر) → Home

من Home أيضاً:
  → Offers History → Offer Detail
```

---

## التقنيات المستخدمة

| الطبقة | التقنية |
|--------|---------|
| Framework | Expo SDK + React Native |
| Navigation | Expo Router (file-based) |
| Fonts | IBM Plex Sans Arabic · Tajawal |
| Icons | Feather Icons |
| State | useState state machine (no Redux) |
| Language | TypeScript |
| Monorepo | pnpm workspaces |

---

## نظام التصميم

| العنصر | القيمة |
|--------|--------|
| الخلفية | `#F8FAFC` (أبيض مائل) |
| اللون الرئيسي | `#10B981` (نعناعي) |
| النص | `#0F172A` (كحلي داكن) |
| الاتجاه | RTL بالكامل |
| الوضع | فاتح فقط |

---

## معاملات التمويل (بيانات المحاكاة)

| البند | القيمة |
|-------|--------|
| مبلغ التمويل | 200,000 ريال |
| المدة | 60 شهراً |
| APR معياري | 5.84% |
| أدنى سعر في المزاد | 3.12% |

---

## هيكل المشروع

```
artifacts/
├── mobile/          # تطبيق Expo الرئيسي
│   ├── app/
│   │   ├── _layout.tsx          # تحميل الخطوط، إجبار RTL
│   │   └── (tabs)/
│   │       ├── _layout.tsx      # Slot passthrough
│   │       └── index.tsx        # آلة الحالة (state machine)
│   └── components/
│       └── screens/
│           ├── SplashScreen.tsx
│           ├── OnboardingScreen.tsx
│           ├── LoginScreen.tsx
│           ├── HomeScreen.tsx
│           ├── LoanRequestScreen.tsx
│           ├── OpenBankingScreen.tsx
│           ├── FinancialAnalysisScreen.tsx
│           ├── PreOfferScreen.tsx
│           ├── AuctionScreen.tsx
│           ├── OffersHistoryScreen.tsx
│           └── OfferDetailScreen.tsx
└── api-server/      # خادم Express (هيكل جاهز)
```

---

## تشغيل المشروع محلياً

```bash
# تثبيت الحزم
pnpm install

# تشغيل تطبيق الموبايل
pnpm --filter @workspace/mobile run dev
```

ثم افتح المتصفح على `localhost:8081` أو امسح QR Code بتطبيق Expo Go.

---

## ملاحظات للمحكّمين

- **لا backend حقيقي** — جميع البيانات محلية ومحاكاة (MVP).
- **لا مصادقة حقيقية** — شاشة Face ID تحاكي المسح فقط.
- **المزاد العكسي** مُحاكى بـ `setInterval` يُنزّل الأسعار تلقائياً.
- **RTL كامل** — النص والتخطيط والأيقونات كلها من اليمين لليسار.
- التطبيق مبني للعمل في المتصفح (Expo Web) وعلى الجهاز الفعلي.

---

## الفريق

مشروع MVP مقدَّم ضمن مسابقة / هاكاثون — **2026**
