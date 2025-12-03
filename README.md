# 🚀 Delayn't - Stop Delaying, Start Living

<p align="center">
  <img src="assets/icon.png" alt="Delayn't Logo" width="120" height="120">
</p>

<p align="center">
  <strong>The app that pushes you to live your greatest life</strong>
</p>

<p align="center">
  <em>"A year from now you will wish you had started today."</em>
</p>

---

## 📱 About

**Delayn't** is a beautiful, motivational goal-tracking app designed to help people stop procrastinating and start achieving their dreams. We all have things we've been putting off - learning a new skill, starting a business, getting healthy, or pursuing a passion. Delayn't reminds you that the time is NOW.

### ✨ Key Features

- **🎯 Track Delayed Goals** - Add goals you've been putting off and see how long you've been waiting
- **🔥 Streak System** - Build momentum with daily streaks
- **💭 Daily Motivation** - Inspiring quotes to keep you focused
- **📊 Progress Tracking** - Visual progress rings and milestone tracking
- **🏆 Achievements** - Unlock badges as you make progress
- **🔔 Smart Reminders** - Gentle push notifications to keep you on track
- **🎨 Beautiful Design** - Warm, energizing sunrise-inspired UI

### 🎨 Design Philosophy

The app uses a vibrant, life-affirming color palette inspired by:
- **Sunrise Colors** - Oranges and corals representing new beginnings
- **Golden Tones** - Representing achievement and success
- **Growth Greens** - Symbolizing progress and life

## 🛠️ Tech Stack

- **React Native** with **Expo** (SDK 50)
- **TypeScript** for type safety
- **React Navigation** for navigation
- **React Native Reanimated** for smooth animations
- **AsyncStorage** for local data persistence
- **Expo Notifications** for push notifications

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/delaynt.git
   cd delaynt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on iOS**
   ```bash
   npm run ios
   ```

5. **Run on Android**
   ```bash
   npm run android
   ```

## 📁 Project Structure

```
delaynt/
├── App.tsx                 # Main app entry point
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── GoalCard.tsx
│   │   ├── GradientBackground.tsx
│   │   ├── ProgressRing.tsx
│   │   ├── QuoteCard.tsx
│   │   ├── StreakCounter.tsx
│   │   └── TextInput.tsx
│   ├── screens/            # App screens
│   │   ├── HomeScreen.tsx
│   │   ├── AddGoalScreen.tsx
│   │   ├── GoalDetailScreen.tsx
│   │   └── AllGoalsScreen.tsx
│   ├── navigation/         # Navigation configuration
│   │   └── Navigation.tsx
│   ├── theme/              # Design system
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   └── spacing.ts
│   ├── data/               # Static data and content
│   │   └── motivationalData.ts
│   └── utils/              # Utilities and helpers
│       └── storage.ts
├── assets/                 # Images and fonts
├── app.json               # Expo configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript configuration
```

## 📲 Building for App Store

### iOS

1. **Configure EAS Build**
   ```bash
   npx eas-cli init
   ```

2. **Build for iOS**
   ```bash
   npm run build:ios
   ```

3. **Submit to App Store**
   ```bash
   npm run submit:ios
   ```

### Android

1. **Build for Android**
   ```bash
   npx eas build --platform android
   ```

## 🎯 Roadmap

- [ ] Cloud sync with user accounts
- [ ] Social features - share achievements
- [ ] Widget support for iOS and Android
- [ ] Apple Watch companion app
- [ ] Dark mode support
- [ ] Habit tracking integration
- [ ] AI-powered goal suggestions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 💖 Acknowledgments

- Inspired by everyone who has ever said "I'll do it tomorrow"
- Built with love to help people live their greatest lives

---

<p align="center">
  <strong>Stop Delaying. Start Living. 🌅</strong>
</p>
