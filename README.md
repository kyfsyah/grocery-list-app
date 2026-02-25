# Grocery List App 🛒

A modern, fast, and offline-first grocery list application built with **React Native**, **Expo**, **React Native Paper** (Material Design 3), and **SQLite**.

## Features

- **Offline-First:** All data is stored locally on your device using `expo-sqlite`. No internet connection required.
- **Categorization:** Items are automatically grouped by category (e.g., Produce, Dairy, Bakery) with beautiful colors and icons.
- **History Tracking:** Checked-off items are moved to a history tab, making it easy to see what you've purchased.
- **Modern UI:** Built using React Native Paper to provide a smooth, accessible, and native-feeling Material Design 3 interface.
- **Dark/Light Mode:** Full support for system themes out of the box.

## Tech Stack

- [Expo](https://expo.dev/) (React Native framework)
- [React Native Paper](https://callstack.github.io/react-native-paper/) (UI Component Library)
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) (Local Database)
- [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)

## Core Logic & Architecture

The app's logic is primarily separated into the UI layer and the Database layer:

1. **Database Layer (`db/groceryService.ts`)**:
   - Manages all interactions with the SQLite database.
   - Provides asynchronous functions to fetch active items (`getActiveItems`), fetch historical items (`getCheckedItems`), and perform CRUD operations (Create, Read, Update, Delete) on the grocery list.
   - Includes a category seeding mechanism to initialize default categories on the first run.

2. **UI & State Layer (`app/(tabs)`)**:
   - Uses React hooks (`useState`, `useFocusEffect`) to fetch data from the database layer whenever the screen comes into focus.
   - Separate screens for **Active List** (`index.tsx`) and **History** (`history.tsx`).
   - Grouping logic is handled on the client-side to organize the flat list of items into category-based sections for intuitive display (e.g., `SectionList`).

3. **Routing (`app/_layout.tsx`)**:
   - Manages the top-level app setup, including database initialization, font loading, and injecting the global Material theme via `PaperProvider`.
   - Before the app fully unhides the splash screen, it ensures the database categories are seeded.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npx expo start
   ```

3. **Run the app:**
   - Scan the QR code using the **Expo Go** app on your phone.
   - Press `a` to open in Android Emulator.
   - Press `i` to open in iOS Simulator.
