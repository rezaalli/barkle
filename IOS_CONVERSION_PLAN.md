# iOS Native Swift App Conversion Plan for Barkle

## Executive Summary
Convert the existing React/TypeScript web app into a native Swift iOS application while maintaining feature parity with the current web implementation. The app will be built for iOS 16+ using SwiftUI, UIKit where needed, and modern iOS development practices.

---

## Current App Analysis

### Technology Stack (Web)
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **UI Framework**: Radix UI + Tailwind CSS + shadcn/ui
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Mobile Wrapper**: Capacitor (currently configured but using web URL)

### Core Features Identified
1. **Authentication** - User login/signup with Supabase Auth
2. **Dog Profile Management** - Create/edit dog profiles with photos
3. **Discovery/Swipe Interface** - Tinder-style card swiping
4. **Matching System** - Like/dislike/superlike functionality
5. **Chat/Messaging** - Real-time conversations between matches
6. **Playdates** - Schedule and manage meetups
7. **Owner Verification** - Identity verification system
8. **Pet Health Verification** - Vaccination records upload
9. **Premium Features** - Subscriptions, boosts, etc.
10. **Push Notifications** - Web push (needs native conversion)
11. **Filters** - Distance, breed, age, size, energy level
12. **Profile** - User settings and preferences

---

## Phase 1: Project Setup & Architecture (Week 1)

### 1.1 Xcode Project Creation
**Tasks:**
- [ ] Create new Xcode project with SwiftUI App template
- [ ] Configure project settings:
  - Bundle ID: `app.lovable.barkle` (or custom domain-based ID)
  - Deployment Target: iOS 16.0
  - Team & Signing certificates
- [ ] Set up .gitignore for Swift/Xcode
- [ ] Configure project structure:
  ```
  Barkle/
  ├── App/
  │   ├── BarkleApp.swift (main app entry)
  │   ├── AppDelegate.swift (if needed)
  │   └── SceneDelegate.swift (if needed)
  ├── Models/
  │   ├── Dog.swift
  │   ├── Match.swift
  │   ├── Message.swift
  │   ├── User.swift
  │   ├── Playdate.swift
  │   └── Verification.swift
  ├── Views/
  │   ├── Authentication/
  │   ├── Discovery/
  │   ├── Matches/
  │   ├── Chat/
  │   ├── Playdates/
  │   ├── Profile/
  │   └── Shared/
  ├── ViewModels/
  │   ├── AuthViewModel.swift
  │   ├── DiscoveryViewModel.swift
  │   ├── MatchesViewModel.swift
  │   ├── ChatViewModel.swift
  │   └── ProfileViewModel.swift
  ├── Services/
  │   ├── SupabaseService.swift
  │   ├── AuthService.swift
  │   ├── StorageService.swift
  │   ├── RealtimeService.swift
  │   └── NotificationService.swift
  ├── Networking/
  │   ├── APIClient.swift
  │   └── NetworkError.swift
  ├── Utils/
  │   ├── Extensions/
  │   ├── Helpers/
  │   └── Constants.swift
  └── Resources/
      ├── Assets.xcassets
      ├── Colors/
      ├── Images/
      └── Info.plist
  ```

### 1.2 Dependencies Setup (Swift Package Manager)
**Required Packages:**
- [ ] **Supabase Swift**: `https://github.com/supabase-community/supabase-swift`
  - Includes: Auth, Database, Storage, Realtime, Functions
- [ ] **Kingfisher**: Image downloading and caching
- [ ] **SwiftUIIntrospect**: For UIKit customization in SwiftUI
- [ ] Optional: **Alamofire** (if additional networking needed)
- [ ] Optional: **SDWebImageSwiftUI** (alternative to Kingfisher)

### 1.3 App Configuration Files
**Create/Configure:**
- [ ] Info.plist entries:
  - Camera usage description
  - Photo library usage description
  - Location when in use usage description
  - Push notification capabilities
- [ ] Entitlements file:
  - Push Notifications
  - Associated Domains (for universal links)
  - App Groups (if using extensions)
- [ ] Configuration files for different environments:
  - Development (dev Supabase project)
  - Production (prod Supabase project)

---

## Phase 2: Core Infrastructure (Week 2)

### 2.1 Supabase Integration
**Implementation:**
```swift
// SupabaseService.swift
class SupabaseService {
    static let shared = SupabaseService()
    private let client: SupabaseClient
    
    init() {
        self.client = SupabaseClient(
            supabaseURL: URL(string: "https://seybyyyasszmvwzrrjsv.supabase.co")!,
            supabaseKey: "YOUR_ANON_KEY"
        )
    }
    
    var auth: AuthClient { client.auth }
    var database: PostgrestClient { client.database }
    var storage: StorageClient { client.storage }
    var realtime: RealtimeClient { client.realtime }
}
```

**Tasks:**
- [ ] Create SupabaseService singleton
- [ ] Implement authentication methods (sign up, sign in, sign out, session management)
- [ ] Set up database queries for all tables
- [ ] Configure storage for photo uploads
- [ ] Set up realtime subscriptions for chat

### 2.2 Data Models
**Convert TypeScript interfaces to Swift structs/classes:**

```swift
// Dog.swift
struct Dog: Codable, Identifiable {
    let id: UUID
    let name: String
    let age: Int
    let breed: String
    let bio: String
    let photos: [String]
    let distance: Double
    let energyLevel: EnergyLevel
    let size: DogSize
    let traits: [String]
    let favoriteTreats: String
    let isVerified: Bool
    let ownerId: UUID
    
    enum EnergyLevel: String, Codable {
        case low, medium, high
    }
    
    enum DogSize: String, Codable {
        case small, medium, large
    }
}

// Match.swift
struct Match: Codable, Identifiable {
    let id: UUID
    let userDogId: UUID
    let matchedDogId: UUID
    let matchedAt: Date
    let lastMessageAt: Date?
    let isNewMatch: Bool
    let hasUnreadMessages: Bool
    let messageCount: Int
    let status: MatchStatus
    let playdateInfo: PlaydateInfo?
    let isSuperLike: Bool
    
    enum MatchStatus: String, Codable {
        case new, chatting, playdateScheduled = "playdate_scheduled"
        case superLike = "super_like", inactive
    }
}

// Message.swift
struct Message: Codable, Identifiable {
    let id: UUID
    let matchId: UUID
    let senderId: UUID
    let content: String
    let createdAt: Date
    let isRead: Bool
}
```

**Tasks:**
- [ ] Create all model files with Codable conformance
- [ ] Add JSON parsing logic
- [ ] Implement computed properties for UI display
- [ ] Add model validation

### 2.3 Authentication System
**ViewModels:**
```swift
@MainActor
class AuthViewModel: ObservableObject {
    @Published var session: Session?
    @Published var user: User?
    @Published var isLoading = false
    @Published var error: String?
    
    func signUp(email: String, password: String) async
    func signIn(email: String, password: String) async
    func signOut() async
    func resetPassword(email: String) async
}
```

**Tasks:**
- [ ] Implement AuthViewModel with all auth flows
- [ ] Create sign-in/sign-up views
- [ ] Add password reset flow
- [ ] Implement session persistence
- [ ] Add biometric authentication (Face ID/Touch ID)

---

## Phase 3: Core UI Implementation (Weeks 3-5)

### 3.1 Navigation & Tab Bar
**Structure:**
```swift
TabView {
    DiscoveryView()
        .tabItem { Label("Discover", systemImage: "flame.fill") }
    
    MatchesView()
        .tabItem { Label("Matches", systemImage: "heart.fill") }
    
    PlaydatesView()
        .tabItem { Label("Playdates", systemImage: "calendar") }
    
    ProfileView()
        .tabItem { Label("Profile", systemImage: "person.fill") }
}
```

**Tasks:**
- [ ] Create main TabView with navigation
- [ ] Implement NavigationStack for each tab
- [ ] Add custom tab bar styling
- [ ] Handle deep linking

### 3.2 Discovery/Swipe Interface
**Key Components:**
- Card stack view with gesture handling
- Swipe animations (left = dislike, right = like, up = superlike)
- Match animation when mutual like occurs

**Implementation Approach:**
- Use `DragGesture` for swipe detection
- `ZStack` for card stacking
- `matchedGeometryEffect` for smooth animations

**Tasks:**
- [ ] Create SwipeCard view component
- [ ] Implement card stack container
- [ ] Add swipe gesture handlers
- [ ] Create like/dislike/superlike buttons
- [ ] Build match modal animation
- [ ] Implement undo functionality (if premium)
- [ ] Add filters button and modal

### 3.3 Matches List
**Features:**
- Grid/list of matched dogs
- Filter by status (new, chatting, playdate scheduled)
- Online status indicators
- Unread message badges

**Tasks:**
- [ ] Create matches list view
- [ ] Implement match card cells
- [ ] Add pull-to-refresh
- [ ] Create filter/sort options
- [ ] Add empty state view

### 3.4 Chat Interface
**Real-time messaging using Supabase Realtime:**
```swift
class ChatViewModel: ObservableObject {
    @Published var messages: [Message] = []
    private var realtimeChannel: RealtimeChannel?
    
    func subscribeToMessages(matchId: UUID) {
        realtimeChannel = SupabaseService.shared.realtime
            .channel("messages:\(matchId)")
            .on("INSERT", filter: "match_id=eq.\(matchId)") { payload in
                // Handle new message
            }
            .subscribe()
    }
}
```

**Tasks:**
- [ ] Create chat view with message bubbles
- [ ] Implement message input with send button
- [ ] Add real-time message subscription
- [ ] Show typing indicators
- [ ] Display read receipts
- [ ] Add photo sharing capability
- [ ] Implement quick responses
- [ ] Create chat header with match info

### 3.5 Playdates
**Features:**
- Schedule new playdates
- View upcoming/past playdates
- Calendar integration
- Location picker (MapKit)

**Tasks:**
- [ ] Create playdate list view
- [ ] Build playdate creation form
- [ ] Integrate EventKit for calendar
- [ ] Add MapKit for location selection
- [ ] Implement confirmation flow
- [ ] Create playdate detail view

### 3.6 Profile Management
**Sections:**
- Dog profiles (create/edit/delete)
- Owner information
- Settings
- Premium subscription
- Verification status

**Tasks:**
- [ ] Create profile overview
- [ ] Build dog profile editor
- [ ] Implement photo upload with camera/gallery
- [ ] Add photo cropping/editing
- [ ] Create settings screen
- [ ] Build verification flow views

---

## Phase 4: Advanced Features (Week 6-7)

### 4.1 Photo Upload & Management
**Using Supabase Storage:**
```swift
func uploadPhoto(_ image: UIImage, dogId: UUID) async throws -> String {
    guard let imageData = image.jpegData(compressionQuality: 0.8) else {
        throw PhotoError.invalidImage
    }
    
    let path = "dogs/\(dogId)/\(UUID().uuidString).jpg"
    try await SupabaseService.shared.storage
        .from("dog-photos")
        .upload(path: path, data: imageData)
    
    return SupabaseService.shared.storage
        .from("dog-photos")
        .getPublicURL(path: path)
}
```

**Tasks:**
- [ ] Implement PHPickerController for photo selection
- [ ] Add camera capture functionality
- [ ] Create image cropper
- [ ] Implement upload progress indicator
- [ ] Add photo ordering/deletion
- [ ] Cache downloaded images (Kingfisher)

### 4.2 Push Notifications
**Setup:**
- Register for remote notifications
- Handle notification permissions
- Store device tokens in Supabase
- Create notification handlers

**Tasks:**
- [ ] Configure push notification certificates in Apple Developer
- [ ] Implement notification registration in app
- [ ] Create notification payload handlers
- [ ] Add notification actions (reply, view)
- [ ] Integrate with Supabase Edge Functions for sending
- [ ] Handle foreground/background/terminated states

### 4.3 Location Services
**Features:**
- Request location permission
- Calculate distances between dogs
- Filter by distance

**Tasks:**
- [ ] Set up CLLocationManager
- [ ] Request location permissions
- [ ] Store user location in Supabase
- [ ] Calculate distance using Haversine formula
- [ ] Update location in background (if applicable)

### 4.4 Premium Features & In-App Purchases
**Features:**
- Unlimited likes
- See who liked you
- Rewind (undo swipes)
- Boosts (increase visibility)
- Super likes

**Tasks:**
- [ ] Configure StoreKit 2
- [ ] Create products in App Store Connect
- [ ] Implement purchase flow
- [ ] Add subscription management
- [ ] Integrate with Supabase Edge Functions (create-checkout)
- [ ] Create premium UI/paywall
- [ ] Add restore purchases

### 4.5 Verification Systems
**Owner Verification:**
- Photo ID upload
- Selfie verification
- Document processing

**Pet Health Verification:**
- Vaccination records upload
- Vet contact information

**Tasks:**
- [ ] Create document upload UI
- [ ] Implement camera-based document capture
- [ ] Add verification status indicators
- [ ] Build admin review system (if needed)

---

## Phase 5: Polish & Optimization (Week 8)

### 5.1 UI/UX Refinement
**Tasks:**
- [ ] Implement smooth animations throughout
- [ ] Add haptic feedback
- [ ] Create loading states for all async operations
- [ ] Design empty states
- [ ] Add error handling with user-friendly messages
- [ ] Implement skeleton loaders
- [ ] Add pull-to-refresh where appropriate

### 5.2 Performance Optimization
**Tasks:**
- [ ] Optimize image loading and caching
- [ ] Implement pagination for lists
- [ ] Add database query optimization
- [ ] Profile app with Instruments
- [ ] Reduce memory footprint
- [ ] Optimize battery usage

### 5.3 Offline Support
**Tasks:**
- [ ] Cache critical data locally
- [ ] Queue actions when offline
- [ ] Show offline indicator
- [ ] Sync when connection restored

### 5.4 Accessibility
**Tasks:**
- [ ] Add VoiceOver labels
- [ ] Ensure Dynamic Type support
- [ ] Test with accessibility features enabled
- [ ] Add accessibility hints and traits
- [ ] Support dark mode properly

---

## Phase 6: Testing (Week 9)

### 6.1 Unit Tests
**Coverage:**
- ViewModels
- Models
- Services
- Utilities

**Tasks:**
- [ ] Write unit tests for all ViewModels
- [ ] Test model parsing and validation
- [ ] Test service layer methods
- [ ] Achieve >70% code coverage

### 6.2 UI Tests
**Coverage:**
- Critical user flows
- Navigation
- Form submission

**Tasks:**
- [ ] Create UI test suite
- [ ] Test authentication flow
- [ ] Test swipe and match flow
- [ ] Test chat functionality
- [ ] Test profile creation

### 6.3 Integration Testing
**Tasks:**
- [ ] Test Supabase integration
- [ ] Test real-time messaging
- [ ] Test push notifications
- [ ] Test in-app purchases

### 6.4 Manual QA
**Testing Matrix:**
- Devices: iPhone SE (3rd gen), iPhone 14, iPhone 16 Pro Max
- iOS versions: iOS 16, 17, 18
- Network conditions: 5G, 4G, 3G, WiFi, Offline

**Tasks:**
- [ ] Test on all target devices
- [ ] Test with poor network conditions
- [ ] Test with different permission states
- [ ] Test edge cases (empty states, errors, etc.)

---

## Phase 7: App Store Preparation (Week 10)

### 7.1 App Store Assets
**Required:**
- [ ] App icon (all sizes)
- [ ] Launch screen
- [ ] Screenshots (all required device sizes)
  - 6.7" (iPhone 16 Pro Max, 15 Pro Max, 14 Pro Max)
  - 6.5" (iPhone 15 Plus, 14 Plus, 13 Pro Max, 12 Pro Max)
  - 5.5" (iPhone 8 Plus)
- [ ] App preview videos (optional but recommended)
- [ ] Privacy policy URL
- [ ] Terms of service URL
- [ ] Support URL

### 7.2 App Store Connect Configuration
**Metadata:**
- [ ] App name: "Barkle - Pet Pal Matches"
- [ ] Subtitle (max 30 chars): "Find playmates for your dog"
- [ ] Description (max 4000 chars)
- [ ] Keywords (max 100 chars)
- [ ] Category: Lifestyle / Social Networking
- [ ] Age rating: 12+ (social networking)
- [ ] Copyright information

### 7.3 Privacy & Permissions
**Required Disclosures:**
- [ ] Data collection practices
- [ ] Third-party tracking (if any)
- [ ] Data linked to user (email, name, photos, location)
- [ ] App Privacy policy on website
- [ ] Data handling and retention policies

### 7.4 Build & Submit
**Tasks:**
- [ ] Archive release build
- [ ] Upload to App Store Connect via Xcode
- [ ] Configure TestFlight for beta testing
- [ ] Invite internal testers
- [ ] Invite external testers (optional)
- [ ] Submit for App Review
- [ ] Respond to any rejection feedback

### 7.5 App Review Preparation
**Common Rejection Reasons to Avoid:**
- Crashes or bugs
- Broken links
- Placeholder content
- Incomplete features
- Missing privacy policy
- Inappropriate content
- Guideline violations

**Test Account:**
- [ ] Create demo account for App Review team
- [ ] Provide test credentials in Review Notes
- [ ] Ensure demo account has sample data

---

## Technical Considerations

### Architecture Pattern: MVVM (Model-View-ViewModel)
**Benefits:**
- Separation of concerns
- Testability
- SwiftUI compatibility
- Reactive programming with Combine

### State Management
**Options:**
- `@StateObject` / `@ObservedObject` for ViewModels
- `@Published` properties in ViewModels
- `@EnvironmentObject` for shared state
- Consider TCA (The Composable Architecture) for complex state

### Networking Layer
**Structure:**
```swift
protocol APIService {
    func fetch<T: Decodable>(_ endpoint: Endpoint) async throws -> T
    func post<T: Encodable, R: Decodable>(_ endpoint: Endpoint, body: T) async throws -> R
}
```

### Error Handling
**Custom error types:**
```swift
enum BarkleError: LocalizedError {
    case networkError(Error)
    case authenticationFailed
    case invalidData
    case serverError(String)
    
    var errorDescription: String? {
        // Provide user-friendly messages
    }
}
```

---

## Migration Strategy for Existing Users

### Option 1: Seamless Transition
- Same Supabase backend
- Existing user accounts work immediately
- Data migration not required

### Option 2: Parallel Operation
- Run web and native apps simultaneously
- Share same database
- Gradually migrate users

### Considerations:
- [ ] Ensure API compatibility
- [ ] Handle version differences
- [ ] Maintain backward compatibility

---

## Post-Launch Tasks

### App Maintenance
- [ ] Monitor crash reports (Crashlytics/Sentry)
- [ ] Track analytics (Firebase/Mixpanel)
- [ ] Monitor App Store reviews
- [ ] Regular updates and bug fixes

### Feature Roadmap
- [ ] iPad support
- [ ] Apple Watch companion app
- [ ] Widgets (iOS 14+)
- [ ] App Clips
- [ ] SharePlay integration
- [ ] Live Activities (iOS 16+)

### Performance Monitoring
- [ ] Set up APM (Application Performance Monitoring)
- [ ] Monitor API response times
- [ ] Track user engagement metrics
- [ ] Monitor subscription conversion rates

---

## Resource Requirements

### Team Composition
- **1 Senior iOS Developer** (lead, 10 weeks full-time)
- **1 iOS Developer** (support, 6 weeks full-time)
- **1 Backend Developer** (Supabase/API adjustments, 2 weeks)
- **1 UI/UX Designer** (2 weeks for iOS-specific designs)
- **1 QA Engineer** (2 weeks for testing)

### Tools & Services
- **Xcode** (free, requires Mac)
- **Apple Developer Account** ($99/year)
- **App Store Connect** (included with developer account)
- **Supabase** (existing backend, current plan)
- **TestFlight** (free, for beta testing)
- **Figma** (for design mockups)
- **Git/GitHub** (version control)

### Hardware Requirements
- Mac with Apple Silicon (M1 or later) or Intel (2017+)
- iPhone for testing (iOS 16+)
- Various test devices or access to device testing service

---

## Timeline Summary

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| **Phase 1: Setup** | Week 1 | Xcode project, dependencies, architecture |
| **Phase 2: Infrastructure** | Week 2 | Supabase integration, models, auth |
| **Phase 3: Core UI** | Weeks 3-5 | All main screens, navigation, swipe interface |
| **Phase 4: Advanced Features** | Weeks 6-7 | Photos, notifications, location, premium |
| **Phase 5: Polish** | Week 8 | Animations, optimization, accessibility |
| **Phase 6: Testing** | Week 9 | Unit tests, UI tests, QA |
| **Phase 7: App Store** | Week 10 | Submission, review, launch |

**Total Duration:** ~10 weeks (2.5 months) with dedicated team

---

## Risk Assessment

### Technical Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Supabase Swift SDK limitations | High | Test early, contribute fixes, or use REST API |
| Real-time messaging complexity | Medium | Use proven patterns, fallback to polling |
| App Store rejection | High | Follow guidelines strictly, prepare test accounts |
| Performance issues | Medium | Profile early, optimize incrementally |
| Push notification setup | Low | Follow Apple docs, test thoroughly |

### Business Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Feature parity delays | Medium | Prioritize MVP features first |
| User adoption of native app | Low | Market benefits, offer incentives |
| Increased maintenance burden | Medium | Share code patterns, good documentation |
| Cost overruns | Medium | Agile approach, regular checkpoints |

---

## Success Metrics

### Technical KPIs
- App launch time < 2 seconds
- Crash-free rate > 99.5%
- Average API response time < 500ms
- App size < 50MB (uncompressed)

### Business KPIs
- App Store rating > 4.5 stars
- Day 1 retention > 40%
- Day 7 retention > 20%
- Time to first match < 5 minutes
- Subscription conversion rate > 5%

---

## Next Steps (Immediate Actions)

1. **Review & Approve Plan** ✅
2. **Set up Apple Developer Account** (if not already done)
3. **Create Xcode project structure**
4. **Install Supabase Swift SDK**
5. **Design iOS-specific UI mockups**
6. **Begin Phase 1 implementation**

---

## Questions to Address Before Starting

1. **Apple Developer Account**: Do you have one? ($99/year required)
2. **Bundle ID**: What domain do you own? (e.g., `com.yourdomain.barkle`)
3. **Design Assets**: Do you have iOS-specific designs or should we adapt from web?
4. **Backend Changes**: Does Supabase backend need any iOS-specific modifications?
5. **Timeline**: Is 10-week timeline acceptable or do you need faster/slower pace?
6. **Features**: Any features to drop or add for iOS version?
7. **TestFlight Beta**: Do you want to run a beta program before launch?
8. **Analytics**: What analytics platform do you want to use?

---

## Appendix: Helpful Resources

### Documentation
- [SwiftUI Tutorials](https://developer.apple.com/tutorials/swiftui)
- [Supabase Swift SDK](https://github.com/supabase-community/supabase-swift)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)

### Sample Code Repositories
- [SwiftUI MVVM Example](https://github.com/kudoleh/iOS-Clean-Architecture-MVVM)
- [Supabase Swift Examples](https://github.com/supabase-community/supabase-swift/tree/main/Examples)

### Design Resources
- [iOS Design Kit](https://developer.apple.com/design/resources/)
- [SF Symbols](https://developer.apple.com/sf-symbols/)

---

**Document Version:** 1.0  
**Last Updated:** 2025-11-16  
**Status:** Ready for Review
