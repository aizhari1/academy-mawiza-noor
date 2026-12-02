# تطبيق أندرويد — موعظة ونور

غلاف Capacitor يفتح:
https://academy-mawiza-noor.vercel.app

## الأيقونة
شعار الأكاديمية على **خلفية بيضاء** (`android/app/src/main/res/mipmap-*`)

## البناء
```bash
cd android-app && npm install
cd android
echo "sdk.dir=$ANDROID_HOME" > local.properties
./gradlew assembleDebug
./gradlew assembleRelease
```

## GitHub Actions
`.github/workflows/android.yml` — بعد النجاح حمّل الـ APK من Artifacts.

أسرار اختيارية: `MAWIZA_STORE_PASSWORD` / `MAWIZA_KEY_PASSWORD` / `MAWIZA_KEY_ALIAS`
