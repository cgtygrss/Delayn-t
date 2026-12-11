<img src="docs/portfolio-cover.webp" alt="Concept illustration for Delaynt" width="180" align="right" />

# Delaynt

Turn postponed plans into daily progress with goals, reminders and a clearer view of what you want to accomplish.

**React Native · Expo · TypeScript · Firebase**

<br clear="all" />

## Experience

- Goal creation, goal details and progress statistics.
- Daily motivation and scheduled reminders.
- Account, profile, friend and chat screens backed by Firebase services.
- Discovery content, an AI assistant interface and subscription flows.
- Native iOS and Android projects with localized interface resources.

## Local development

The app uses Expo SDK 54 and native modules. Install a Node.js version supported by that Expo release, plus Xcode for iOS or Android Studio for Android.

```sh
git clone https://github.com/cgtygrss/delaynt.git
cd delaynt
npm install
npm start
```

Create a local `.env` with the Firebase project configuration read by [app.config.js](app.config.js). Google sign-in uses the corresponding web, iOS and Android client IDs. Set up your own Firebase project and platform configuration before using account features.

For native development, run the appropriate command in another terminal.

```sh
npm run ios
npm run android
```

## Repository guide

| Path | Responsibility |
| --- | --- |
| [App.tsx](App.tsx) | Application entry point |
| [src/screens/](src/screens/) | Goals, motivation, discovery, social and account screens |
| [src/services/](src/services/) | Storage, notifications, Firebase and service integrations |
| [src/config/](src/config/) | Firebase, purchase and package configuration |
| [functions/](functions/) | Firebase Functions backend |
| [assets/](assets/) | Icons, illustrations and other bundled media |

## Native builds

The repository provides `npm run build:ios` and `npm run build:android` for EAS builds. These require your Expo account, application identifiers and signing configuration. iOS submission is available through `npm run submit:ios`.
