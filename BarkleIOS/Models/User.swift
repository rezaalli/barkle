import Foundation

struct User: Codable, Identifiable {
    let id: UUID
    var email: String
    var fullName: String?
    var phoneNumber: String?
    var profilePhotoUrl: String?
    var bio: String?
    var location: Location?
    var isVerified: Bool
    var isPremium: Bool
    var premiumExpiresAt: Date?
    var createdAt: Date
    var updatedAt: Date
    
    // Settings
    var notificationsEnabled: Bool
    var showOnlineStatus: Bool
    var maxDistance: Double // in kilometers
    var agePreference: AgeRange?
    var sizePreference: [Dog.DogSize]?
    var energyPreference: [Dog.EnergyLevel]?
}

struct Location: Codable {
    let latitude: Double
    let longitude: Double
    let city: String?
    let state: String?
    let country: String?
}

struct AgeRange: Codable {
    let min: Int
    let max: Int
}

// MARK: - User Profile
struct UserProfile: Codable {
    let user: User
    let dogs: [Dog]
    let stats: UserStats
}

struct UserStats: Codable {
    let totalMatches: Int
    let totalPlaydates: Int
    let memberSince: Date
    let profileViews: Int
}

// MARK: - Mock Data
extension User {
    static let mock = User(
        id: UUID(),
        email: "owner@example.com",
        fullName: "Sarah Johnson",
        phoneNumber: "+1234567890",
        profilePhotoUrl: nil,
        bio: "Dog lover and park enthusiast. Looking for playmates for my pup!",
        location: Location(
            latitude: 40.7128,
            longitude: -74.0060,
            city: "New York",
            state: "NY",
            country: "USA"
        ),
        isVerified: true,
        isPremium: false,
        premiumExpiresAt: nil,
        createdAt: Date().addingTimeInterval(-86400 * 30),
        updatedAt: Date(),
        notificationsEnabled: true,
        showOnlineStatus: true,
        maxDistance: 25.0,
        agePreference: AgeRange(min: 1, max: 10),
        sizePreference: nil,
        energyPreference: nil
    )
}
