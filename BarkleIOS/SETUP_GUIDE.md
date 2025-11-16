# Barkle iOS Setup Guide

Complete step-by-step instructions to get your native iOS app running in Xcode.

## 📋 Prerequisites Checklist

- [ ] macOS 13.0 or later
- [ ] Xcode 15.0 or later installed
- [ ] Apple Developer Account (free tier OK for simulator, paid for devices/App Store)
- [ ] Supabase project credentials ready

## 🎯 Quick Start (5 Steps)

### Step 1: Create Xcode Project

1. Open Xcode
2. File → New → Project
3. Select **iOS** → **App** template
4. Configure:
   - **Product Name**: Barkle
   - **Team**: Select your developer team
   - **Organization Identifier**: `app.lovable` (or your own)
   - **Bundle Identifier**: `app.lovable.barkle` (or custom)
   - **Interface**: SwiftUI
   - **Language**: Swift
   - **Storage**: None
   - **Testing**: Include Tests (optional)
5. Save to `/workspace/BarkleIOS/`

### Step 2: Add Dependencies (Swift Package Manager)

1. In Xcode, select your project in the Navigator
2. Select the **Barkle** target
3. Go to **Package Dependencies** tab
4. Click **+** to add packages:

**Package 1: Supabase**
- URL: `https://github.com/supabase-community/supabase-swift`
- Version: `2.5.0` or later
- Add to target: Barkle

**Package 2: Kingfisher**
- URL: `https://github.com/onevcat/Kingfisher`
- Version: `7.10.0` or later
- Add to target: Barkle

5. Wait for packages to resolve (may take 1-2 minutes)

### Step 3: Copy Swift Files

All the Swift files have been created in the `/workspace/BarkleIOS/` directory. In Xcode:

1. **Delete** the default `ContentView.swift` and `BarkleApp.swift` that Xcode created
2. **Drag and drop** the entire `/workspace/BarkleIOS/` folder structure into your Xcode project:
   - App/
   - Models/
   - Views/
   - ViewModels/
   - Services/
   - Utils/
   - Resources/

3. When prompted, select:
   - ✅ Copy items if needed
   - ✅ Create groups
   - ✅ Add to target: Barkle

### Step 4: Configure Info.plist

1. Select **Info.plist** in the Resources folder
2. Verify all privacy permissions are present (they should be from the file we created)
3. Or use Xcode's built-in editor:
   - Select project → Target → Info tab
   - Add Custom iOS Target Properties

### Step 5: Configure Supabase (IMPORTANT!)

Open `Services/SupabaseService.swift` and update with your Supabase credentials:

```swift
private let supabaseURL = "YOUR_SUPABASE_URL"
private let supabaseKey = "YOUR_SUPABASE_ANON_KEY"
```

## 🎨 Assets Setup

### App Icon
1. Select **Assets.xcassets** in Xcode
2. Click on **AppIcon**
3. Drag and drop your app icon images (various sizes required)
4. Or use a tool like [Icon Set Creator](https://apps.apple.com/app/icon-set-creator/id939343785)

### Launch Screen
1. Select **Assets.xcassets**
2. Add a new Color Set named "LaunchScreenBackground"
3. Set to white or your brand color

## ⚙️ Project Settings

### General Tab
- **Display Name**: Barkle
- **Bundle Identifier**: app.lovable.barkle
- **Version**: 1.0.0
- **Build**: 1
- **Deployment Target**: iOS 16.0

### Signing & Capabilities Tab
1. **Automatically manage signing**: ✅ Enabled
2. **Team**: Select your team
3. Click **+ Capability** to add:
   - ✅ Push Notifications
   - ✅ Background Modes → Remote notifications
   - ✅ Associated Domains (for universal links, optional)

### Build Settings (Optional Optimizations)
Search and set:
- **Swift Compiler - Language**: Swift 5
- **Enable Bitcode**: No
- **Optimization Level**: 
  - Debug: `-Onone`
  - Release: `-O`

## 🗃️ Supabase Database Setup

Ensure your Supabase database has these tables:

### Required Tables

1. **users**
   ```sql
   CREATE TABLE users (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     email TEXT UNIQUE NOT NULL,
     full_name TEXT,
     phone_number TEXT,
     profile_photo_url TEXT,
     bio TEXT,
     is_verified BOOLEAN DEFAULT FALSE,
     is_premium BOOLEAN DEFAULT FALSE,
     premium_expires_at TIMESTAMPTZ,
     notifications_enabled BOOLEAN DEFAULT TRUE,
     show_online_status BOOLEAN DEFAULT TRUE,
     max_distance FLOAT DEFAULT 25.0,
     created_at TIMESTAMPTZ DEFAULT NOW(),
     updated_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```

2. **dog_profiles**
   ```sql
   CREATE TABLE dog_profiles (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     age INTEGER NOT NULL,
     breed TEXT NOT NULL,
     bio TEXT,
     photos TEXT[] DEFAULT '{}',
     energy_level TEXT CHECK (energy_level IN ('low', 'medium', 'high')),
     size TEXT CHECK (size IN ('small', 'medium', 'large')),
     gender TEXT CHECK (gender IN ('male', 'female')),
     traits TEXT[] DEFAULT '{}',
     favorite_treats TEXT,
     is_verified BOOLEAN DEFAULT FALSE,
     weight FLOAT,
     created_at TIMESTAMPTZ DEFAULT NOW(),
     updated_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```

3. **swipes**
   ```sql
   CREATE TABLE swipes (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     user_dog_id UUID REFERENCES dog_profiles(id) ON DELETE CASCADE,
     target_dog_id UUID REFERENCES dog_profiles(id) ON DELETE CASCADE,
     action TEXT CHECK (action IN ('like', 'dislike', 'superlike')),
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```

4. **matches**
   ```sql
   CREATE TABLE matches (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     user_dog_id UUID REFERENCES dog_profiles(id) ON DELETE CASCADE,
     matched_dog_id UUID REFERENCES dog_profiles(id) ON DELETE CASCADE,
     matched_at TIMESTAMPTZ DEFAULT NOW(),
     last_message_at TIMESTAMPTZ,
     is_new_match BOOLEAN DEFAULT TRUE,
     has_unread_messages BOOLEAN DEFAULT FALSE,
     message_count INTEGER DEFAULT 0,
     status TEXT DEFAULT 'new' CHECK (status IN ('new', 'chatting', 'playdate_scheduled', 'super_like', 'inactive')),
     is_super_like BOOLEAN DEFAULT FALSE
   );
   ```

5. **messages**
   ```sql
   CREATE TABLE messages (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
     sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
     content TEXT NOT NULL,
     message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'playdate_request', 'system')),
     image_url TEXT,
     is_read BOOLEAN DEFAULT FALSE,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```

### Storage Buckets

Create these storage buckets in Supabase:
1. **dog-photos** - Public bucket for dog profile images
2. **verification-docs** - Private bucket for verification documents
3. **user-photos** - Public bucket for user profile images

### Enable Realtime

For real-time messaging, enable Realtime for the `messages` table:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

## 🏃 Running the App

### Simulator
1. Select a simulator from the device menu (e.g., iPhone 15)
2. Press **Cmd+R** or click the Play button
3. App should build and launch in the simulator

### Physical Device
1. Connect your iPhone/iPad via USB
2. Select your device from the device menu
3. Trust the computer on your device if prompted
4. Press **Cmd+R**
5. On first run, go to Settings → General → VPN & Device Management → Trust developer

## 🐛 Troubleshooting

### "Cannot find 'Supabase' in scope"
- Ensure Swift Package Manager dependencies are fully resolved
- Try: File → Packages → Reset Package Caches
- Clean build folder: Shift+Cmd+K

### "Missing Required Architecture"
- Set Build Settings → Architectures → arm64 (for devices)
- Set Build Settings → Architectures → arm64, x86_64 (for simulator)

### Build Errors in Swift Files
- Check that all files are added to the Barkle target
- Verify Swift version: Build Settings → Swift Language Version = Swift 5

### Supabase Connection Issues
- Verify your Supabase URL and key are correct
- Check Info.plist has NSAppTransportSecurity exception for supabase.co
- Ensure internet connection on simulator/device

### Real-time Not Working
- Verify Realtime is enabled for your tables in Supabase dashboard
- Check that the Realtime subscription is properly set up in MessageService.swift

## ✅ Verification Checklist

After setup, verify these work:

- [ ] App launches without crashes
- [ ] Sign up creates a new account
- [ ] Sign in with existing credentials works
- [ ] Can view discovery feed (with mock data or real data)
- [ ] Swipe gestures work
- [ ] Navigation between tabs works
- [ ] Profile view displays correctly

## 🚀 Next Steps

After basic setup is working:

1. **Add Real Data**
   - Create dog profiles in Supabase
   - Test with multiple accounts

2. **Configure Push Notifications**
   - Set up APNS certificates in Apple Developer
   - Configure in Supabase Edge Functions

3. **Implement Photo Upload**
   - Use PHPickerViewController
   - Upload to Supabase Storage

4. **Add Location Services**
   - Implement CLLocationManager
   - Calculate distances with Haversine formula

5. **Premium Features**
   - Set up In-App Purchases in App Store Connect
   - Configure StoreKit 2

6. **Testing**
   - TestFlight beta testing
   - QA on multiple devices

## 📚 Additional Resources

- [SwiftUI Tutorials](https://developer.apple.com/tutorials/swiftui)
- [Supabase Swift SDK Docs](https://github.com/supabase-community/supabase-swift)
- [iOS App Distribution Guide](https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases)

## 💬 Support

If you encounter issues:
1. Check the README.md for documentation
2. Review the IOS_CONVERSION_PLAN.md for architecture details
3. Search for Swift/SwiftUI solutions
4. Check Supabase documentation

---

**Last Updated**: November 16, 2025  
**Status**: Ready for Xcode setup
