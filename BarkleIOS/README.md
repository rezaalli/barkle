# Barkle iOS App

A native iOS application for connecting dog owners and facilitating playdates for their pups.

## 📱 Overview

Barkle is a Tinder-style matching app for dogs, allowing owners to:
- Discover nearby dogs through an intuitive swipe interface
- Match with compatible playmates
- Chat in real-time with other dog owners
- Schedule and manage playdates
- Verify their identity and their pet's health records
- Subscribe to premium features

## 🛠 Tech Stack

- **Language**: Swift 5.9+
- **Framework**: SwiftUI
- **Architecture**: MVVM (Model-View-ViewModel)
- **Minimum iOS**: 16.0
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Dependencies**: 
  - Supabase Swift SDK
  - Kingfisher (Image caching)

## 📁 Project Structure

```
BarkleIOS/
├── App/
│   ├── BarkleApp.swift          # App entry point
│   └── ContentView.swift         # Root view with auth routing
├── Models/
│   ├── Dog.swift                # Dog profile model
│   ├── Match.swift              # Match model
│   ├── Message.swift            # Message model
│   └── User.swift               # User model
├── Views/
│   ├── Authentication/          # Sign in/up views
│   ├── Discovery/              # Swipe interface
│   ├── Matches/                # Match list
│   ├── Chat/                   # Real-time messaging
│   ├── Playdates/              # Playdate management
│   ├── Profile/                # User & dog profiles
│   └── Shared/                 # Reusable components
├── ViewModels/
│   ├── AuthViewModel.swift
│   ├── DiscoveryViewModel.swift
│   ├── MatchesViewModel.swift
│   └── ChatViewModel.swift
├── Services/
│   ├── SupabaseService.swift   # Supabase client setup
│   ├── AuthService.swift       # Authentication
│   ├── DogService.swift        # Dog CRUD operations
│   ├── MatchService.swift      # Match management
│   └── MessageService.swift    # Real-time messaging
├── Utils/
│   ├── Constants.swift         # App constants
│   └── Extensions/             # Swift extensions
└── Resources/
    ├── Assets.xcassets         # Images & colors
    └── Info.plist              # App configuration
```

## 🚀 Getting Started

### Prerequisites

- macOS 13.0 or later
- Xcode 15.0 or later
- Apple Developer Account (for device testing and App Store submission)

### Installation

1. **Clone the repository**
   ```bash
   cd BarkleIOS
   ```

2. **Install dependencies**
   
   This project uses Swift Package Manager. Dependencies will be automatically fetched when you open the project in Xcode.

3. **Configure Supabase**
   
   Update `Services/SupabaseService.swift` with your Supabase project credentials:
   ```swift
   private let supabaseURL = "YOUR_SUPABASE_URL"
   private let supabaseKey = "YOUR_SUPABASE_ANON_KEY"
   ```

4. **Open in Xcode**
   ```bash
   open BarkleIOS.xcodeproj
   ```

5. **Build and Run**
   - Select a simulator or connected device
   - Press Cmd+R to build and run

## 🔐 Configuration

### Info.plist Permissions

The app requires the following permissions (already configured in Info.plist):

- **Camera**: For taking dog profile photos
- **Photo Library**: For selecting existing photos
- **Location (When In Use)**: For finding nearby dogs
- **Push Notifications**: For match and message alerts

### Environment Variables

Create a `Config.xcconfig` file for different environments:

```
// Config.xcconfig
SUPABASE_URL = https://your-project.supabase.co
SUPABASE_ANON_KEY = your-anon-key
```

## 📦 Features

### Core Features
- ✅ User authentication (sign up, sign in, sign out)
- ✅ Dog profile creation and management
- ✅ Discovery swipe interface (like, dislike, super like)
- ✅ Real-time matching
- ✅ In-app messaging with Supabase Realtime
- ✅ Match filtering and sorting
- ✅ Playdate scheduling

### Premium Features (To Implement)
- 🔄 Unlimited likes
- 🔄 See who liked you
- 🔄 Rewind (undo swipes)
- 🔄 Profile boosts
- 🔄 Advanced filters

### Additional Features (To Implement)
- 🔄 Push notifications (APNS)
- 🔄 Photo upload and management
- 🔄 Owner verification
- 🔄 Pet health verification
- 🔄 Location-based filtering
- 🔄 In-app purchases

## 🧪 Testing

### Unit Tests
```bash
# Run from Xcode
Cmd+U

# Or from command line
xcodebuild test -scheme BarkleIOS -destination 'platform=iOS Simulator,name=iPhone 15'
```

### UI Tests
```bash
# Run UI tests in Xcode
Select the BarkleIOSUITests scheme and press Cmd+U
```

## 📱 Building for Release

1. **Update Version Number**
   - In Xcode, select the project
   - Update "Version" and "Build" numbers

2. **Archive the App**
   - Select "Any iOS Device (arm64)" as the destination
   - Product > Archive

3. **Distribute to App Store**
   - In the Organizer window, select the archive
   - Click "Distribute App"
   - Follow the prompts to submit to App Store Connect

## 🎨 Design System

### Colors
- Primary: Orange (`#FF9900`)
- Secondary: Pink (`#FF6699`)
- Success: Green (`#33CC66`)
- Accent: Blue (`#0080FF`)

### Typography
- Title: SF Rounded Bold 34pt
- Headline: SF Rounded Semibold 22pt
- Body: SF Pro Regular 16pt
- Caption: SF Pro Regular 12pt

## 📚 Documentation

- [Supabase Swift Documentation](https://github.com/supabase-community/supabase-swift)
- [SwiftUI Documentation](https://developer.apple.com/documentation/swiftui)
- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)

## 🐛 Known Issues

- [ ] Real-time messaging needs Supabase Realtime channel configuration
- [ ] Image upload requires Storage bucket setup
- [ ] Push notifications need APNS certificate configuration

## 📝 TODO

See the main conversion plan at `/workspace/IOS_CONVERSION_PLAN.md` for the complete roadmap.

## 📄 License

All rights reserved. This is proprietary software.

## 👥 Contributors

- Development Team: To be added

## 📞 Support

For support, email support@barkle.app or create an issue in the repository.

---

**Last Updated**: November 16, 2025
**Version**: 1.0.0 (Build 1)
