# Fundatrix Compare · Firebase Hosting + GitHub

இந்த version-ல் 5 firms, 13 plans, 53 plan/size combinations உள்ளன. எல்லா நிறுவனங்களின் முழுப் பட்டியல் இல்லை. Live fee feed இல்லை. முதல் deployment-க்கு முன் ஒவ்வொரு plan-ன் Rules மற்றும் Fees link-ல் விதி, கட்டணம், payout, தொடங்கிய ஆண்டு சரிபார்க்கவும். குறிப்பாக FTMO மற்றும் Topstep கட்டணங்களில் காலியாக உள்ளவை உறுதிப்படுத்தப்படவில்லை. ★ என்பது சந்தைக்குள் நிறுவனம் தொடங்கிய ஆண்டின் வரிசை மட்டுமே.

## 1. GitHub மாற்றங்கள்

1. Existing repo-ல் புதிய branch fundatrix-compare உருவாக்கவும். ZIP extract செய்து இந்த folder-ல் உள்ள files-ஐ பயன்படுத்தவும். ZIP file மட்டும் upload செய்தால் இயங்காது.
2. புதிய static Firebase Hosting site என்றால் root-ல் firebase.json, firestore.rules, check.cjs மற்றும் public/ folder சேர்க்கவும். public/index.html, public/mark.svg, public/css/main.css, public/js/app.js, public/js/auth.js, public/data/plans.json, public/sections/compare.html, tools.html, spreads.html அனைத்தையும் ஒரே version-ஆக பயன்படுத்தவும். File names case-sensitive.
3. ஏற்கெனவே website இருந்தால் தனி folder-ல் முதலில் சோதிக்கவும். Existing firebase.json-ல் hosting.public எந்த folder என்பதைக் கவனிக்கவும். React/Vite build இருந்தால் அதன் source-ஐ overwrite செய்யாதீங்க. தனி Firebase Hosting site அல்லது தனி staging project பயன்படுத்தவும். Existing hosting targets, rewrites, functions, indexes, .firebaserc மற்றும் CI workflow settings பாதுகாக்கவும். GitHub push மட்டும் deploy ஆகாது. Existing workflow auto-deploy செய்தால் merge முன்னர் target சரிபார்க்கவும்.
4. பழைய version-ன் demoName, demo login handler, hardcoded 500 PTS, fixed discount, review widgets, Journal/Business menu, பழைய app.js script reference, duplicate Firebase initialization ஆகியவை புதிய entry page-ல் வேண்டாம். பழைய user data அல்லது Firestore collections delete செய்ய வேண்டாம்.
5. Service account JSON, private keys, OAuth client secrets, tokens, node_modules, .firebase folder எதையும் GitHub-ல் சேர்க்காதீங்க.

## 2. Firebase Console

1. https://console.firebase.google.com/ → சரியான project → Project settings → General → Your apps. Web app இல்லாவிட்டால் Add app → Web. Project ID குறித்துக்கொள்ளவும்.
2. Authentication → Get started → Sign-in method → Google → Enable → support email → Save. Settings → Authorized domains-ல் பயன்படுத்தும் PROJECT_ID.web.app மற்றும் சொந்த domain உள்ளதா பார்க்கவும். Local test தேவைப்பட்டால் localhost சேர்க்கவும். Domain மட்டும் சேர்க்கவும்.
3. Firestore Database → default database இருக்கிறதா பார்க்கவும். இல்லையெனில் production mode-ல் உருவாக்கவும். Existing database-ஐ மாற்ற வேண்டாம்.
4. புதிய தனி project-க்கு இந்த firestore.rules பயன்படுத்தலாம். Existing project-ல் முழு rules-ஐ replace செய்யாதீங்க. உள்ள match /databases/{database}/documents block உள்ளே fundatrixPoints match மட்டும் merge செய்யவும். Broad wildcard allow rules access கொடுக்காதபடி சரிபார்க்கவும். Rules Playground-ல் சொந்த UID get மட்டும் அனுமதி, பிற UID get, list, client write அனைத்தும் deny என்று சோதிக்கவும். Existing rules-ஐ backup செய்து merged rules மட்டும் publish செய்யவும்.
5. இந்த build Firebase Hosting-ன் /__/firebase/init.json மூலம் web config பெறும். API key paste தேவையில்லை. GitHub Pages, file:// அல்லது சாதாரண local server-ல் login இயங்காது. Hosting project மற்றும் Auth project ஒன்றாக இருக்க வேண்டும்.

## 3. Windows PowerShell

Node.js தற்போதைய LTS நிறுவிய பின் firebase.json இருக்கும் folder-ல் இயக்கவும். PROJECT_ID இடத்தில் உங்கள் project ID பயன்படுத்தவும்.

```powershell
npm install -g firebase-tools
firebase login
firebase projects:list
node check.cjs
firebase hosting:channel:deploy compare-test --project PROJECT_ID
```

Preview URL-ன் hostname-ஐ authorized domains-ல் சேர்த்து sign-in சோதிக்கவும். Hosting preview அதே project-ன் உண்மையான backend-ஐ பயன்படுத்தும். சோதனைக்கு தனி project சிறந்தது. புதிய project-ல் மட்டும் அல்லது rules merge சரிபார்த்த பிறகு கீழே முதல் command இயக்கவும். Console-ல் rules publish செய்திருந்தால் முதல் command தவிர்க்கவும். இரண்டாவது command live Hosting site-ஐ மாற்றும். சரியான target உறுதியான பிறகு மட்டும் இயக்கவும்.

```powershell
firebase deploy --only firestore:rules --project PROJECT_ID
firebase deploy --only hosting --project PROJECT_ID
```

Repo-ல் பல hosting sites இருந்தால் configured target பெயருடன் hosting:TARGET மட்டும் deploy செய்யவும். ஏற்கெனவே config உள்ளதால் firebase init மூலம் files overwrite செய்ய வேண்டாம்.

## 4. Google login மற்றும் points

Sign in with Google → account தேர்வு → Account → points → Sign out. Authentication → Users-ல் UID எடுக்கவும். Firestore-ல் fundatrixPoints collection → document ID அதே UID → balance field, number வகை, பூஜ்ஜியம் அல்லது positive integer. Document இல்லையென்றால் 0 PTS. Permission error என்றால் Points unavailable. Client balance மாற்ற முடியாது. Admin மட்டுமே சரிபார்த்த points எழுத வேண்டும். Verified purchase webhook, automatic credit, redemption இந்த build-ல் இல்லை. Login அல்லது coupon click அடிப்படையில் points கொடுக்க வேண்டாம்.

auth/unauthorized-domain வந்தால் hostname சரிபார்க்கவும். auth/operation-not-allowed வந்தால் Google provider enable செய்யவும். Popup blocked என்றால் browser popup அனுமதி பார்க்கவும். Sign-in unavailable என்றால் deployed domain-ல் /__/firebase/init.json JSON தருகிறதா பார்க்கவும். Firestore permission error என்றால் UID, database, merged rules சரிபார்க்கவும்.

## 5. Approved coupons

public/data/plans.json-ல் ஒவ்வொரு plan-ன் கடைசி object-ல் offers காலியாக உள்ளது. Approval வந்த பிறகு மட்டுமே மாற்றவும். கீழே format மட்டும். உண்மையான vendor URL, code, percentage, UTC expiry கொடுக்கவும். 50 என்பது $50K size. அதே index-ல் fees மதிப்பு இருக்க வேண்டும்.

```json
{"offers":{"50":{"regular":10,"newUser":20,"code":"APPROVED_CODE","url":"https://example.com/partner","until":"2020-01-01T00:00:00Z"}}}
```

Expired example இயங்காது. Active offer-ல் Use button code copy செய்ய முயன்று provider URL-ஐ புதிய tab-ல் திறக்கும். Auto-apply வேண்டுமெனில் vendor தரும் coupon URL பயன்படுத்தவும். Checkout eligibility provider தீர்மானிப்பார். Trusted editor மட்டும் JSON மாற்றவும். User input நேரடியாக சேர்க்க வேண்டாம்.

## 6. Release checks

360px, 390px, tablet, desktop மற்றும் Firefox/Chrome-ல் market மாற்றம், firm click, 2–5 selections, Differences only, CSV, calculator, popup, refresh, sign out, இரண்டாவது account isolation ஆகியவற்றைச் சோதிக்கவும். Tests in check.cjs use a simulated DOM. Browser layout மற்றும் production login சோதனைகள் தனியாக தேவை.

[Google login](https://firebase.google.com/docs/auth/web/google-signin) · [Hosting config](https://firebase.google.com/docs/hosting/reserved-urls) · [Rules](https://firebase.google.com/docs/firestore/security/get-started) · [Hosting](https://firebase.google.com/docs/hosting/quickstart)
