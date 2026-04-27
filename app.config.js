import 'dotenv/config';

export default {
  expo: {
    owner: "cgtygrss",
    name: "Delayn't",
    slug: "delaynt",
    version: "1.1.0",
    scheme: "delaynt",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#101214"
    },
    updates: {
      url: "https://u.expo.dev/f3b77929-f21f-47ee-891c-6a586c70044d"
    },
    runtimeVersion: "1.1.0",
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      icon: "./assets/app-icon.icon",
      bundleIdentifier: "com.cgtygrss.delaynt",
      buildNumber: "10",
      infoPlist: {
        UIBackgroundModes: ["fetch", "remote-notification"],
        ITSAppUsesNonExemptEncryption: false
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/android-icon.png",
        backgroundImage: "./assets/android-icon.png",
        monochromeImage: "./assets/android-icon.png",
        backgroundColor: "#101214"
      },
      package: "com.cgtygrss.delaynt"
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    plugins: [
      "expo-font",
      [
        "@react-native-google-signin/google-signin",
        {
          iosUrlScheme: "com.googleusercontent.apps.528866082980-fblcsmf66cbfjeq6nnhhs9dkla16va6k"
        }
      ]
    ],
    extra: {
      // Google OAuth Client IDs from .env (with hardcoded fallbacks for the new project)
      googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID || "528866082980-1linbbrh9icsi6iv33snljfni8me2bbk.apps.googleusercontent.com",
      googleIosClientId: process.env.GOOGLE_IOS_CLIENT_ID || "528866082980-fblcsmf66cbfjeq6nnhhs9dkla16va6k.apps.googleusercontent.com",
      googleAndroidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID || "528866082980-1linbbrh9icsi6iv33snljfni8me2bbk.apps.googleusercontent.com",
      // Firebase Configuration from .env
      firebaseApiKey: process.env.FIREBASE_API_KEY,
      firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN,
      firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
      firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
      firebaseAppId: process.env.FIREBASE_APP_ID,
      firebaseMeasurementId: process.env.FIREBASE_MEASUREMENT_ID,
      // AI provider keys stay server-side in Firebase Functions secrets.
      eas: {
        projectId: "f3b77929-f21f-47ee-891c-6a586c70044d"
      }
    }
  }
};
