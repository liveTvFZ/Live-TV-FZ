# Live TV FZ — Android app

Chhoti si WebView app hai jo wohi website kholti hai:
https://livetvfz.github.io/Live-TV-FZ/

- Package: `com.livetvfz.app`, version 1.0 (code 1)
- Download page: site ke andar `app.html`
- APK repo mein `Live-TV-FZ.apk.b64` (base64 text) ki surat mein rakhi hai,
  kyunke GitHub par binary file is tareeqe se nahi ja sakti; download page
  usay asal `.apk` bana kar deta hai.

## Dobara banana

JDK 17 aur Android SDK (platform 34 + build-tools) chahiye:

```bash
export JAVA_HOME=/path/to/jdk17
export ANDROID_HOME=/path/to/android-sdk
export PATH="$JAVA_HOME/bin:$PATH"
cd android && bash build-apk.sh
cd .. && base64 -w 76 Live-TV-FZ.apk > Live-TV-FZ.apk.b64
```

Signing keystore repo mein **nahi** rakhi jati — woh app ki master chaabi
hai. Update banate waqt wohi purani keystore istemal karni hogi, warna
phone update install nahi karega (purani app hata kar nayi lagani hogi).
