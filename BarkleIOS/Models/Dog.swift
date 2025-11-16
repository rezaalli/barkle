import Foundation

struct Dog: Codable, Identifiable, Hashable {
    let id: UUID
    let name: String
    let age: Int
    let breed: String
    let bio: String
    let photos: [String]
    let distance: Double?
    let energyLevel: EnergyLevel
    let size: DogSize
    let traits: [String]
    let favoriteTreats: String?
    let isVerified: Bool
    let ownerId: UUID
    let gender: Gender?
    let weight: Double?
    let createdAt: Date?
    let updatedAt: Date?
    
    enum EnergyLevel: String, Codable, CaseIterable {
        case low = "low"
        case medium = "medium"
        case high = "high"
        
        var displayName: String {
            switch self {
            case .low: return "Calm & Relaxed"
            case .medium: return "Moderate Energy"
            case .high: return "Very Active"
            }
        }
        
        var icon: String {
            switch self {
            case .low: return "🐢"
            case .medium: return "🐕"
            case .high: return "⚡"
            }
        }
    }
    
    enum DogSize: String, Codable, CaseIterable {
        case small = "small"
        case medium = "medium"
        case large = "large"
        
        var displayName: String {
            switch self {
            case .small: return "Small (< 25 lbs)"
            case .medium: return "Medium (25-60 lbs)"
            case .large: return "Large (> 60 lbs)"
            }
        }
    }
    
    enum Gender: String, Codable {
        case male = "male"
        case female = "female"
        
        var icon: String {
            switch self {
            case .male: return "♂"
            case .female: return "♀"
            }
        }
    }
    
    // Computed properties for display
    var displayAge: String {
        age == 1 ? "1 year" : "\(age) years"
    }
    
    var displayDistance: String {
        guard let distance = distance else { return "Unknown" }
        let miles = distance * 0.621371 // Convert km to miles
        if miles < 1 {
            return "< 1 mile away"
        } else if miles < 10 {
            return String(format: "%.1f miles away", miles)
        } else {
            return String(format: "%.0f miles away", miles)
        }
    }
    
    var primaryPhoto: String {
        photos.first ?? ""
    }
}

// MARK: - Mock Data for Development
extension Dog {
    static let mock = Dog(
        id: UUID(),
        name: "Buddy",
        age: 3,
        breed: "Golden Retriever",
        bio: "I love playing fetch and making new friends at the dog park! Always up for an adventure.",
        photos: ["buddy-avatar"],
        distance: 2.5,
        energyLevel: .high,
        size: .large,
        traits: ["Friendly", "Playful", "Good with kids"],
        favoriteTreats: "Peanut butter treats",
        isVerified: true,
        ownerId: UUID(),
        gender: .male,
        weight: 65.0,
        createdAt: Date(),
        updatedAt: Date()
    )
    
    static let mockList: [Dog] = [
        mock,
        Dog(
            id: UUID(),
            name: "Bella",
            age: 2,
            breed: "French Bulldog",
            bio: "Small but mighty! I love cuddles and short walks.",
            photos: ["bella-profile"],
            distance: 1.2,
            energyLevel: .low,
            size: .small,
            traits: ["Affectionate", "Calm", "Indoor-friendly"],
            favoriteTreats: "Cheese cubes",
            isVerified: true,
            ownerId: UUID(),
            gender: .female,
            weight: 22.0,
            createdAt: Date(),
            updatedAt: Date()
        ),
        Dog(
            id: UUID(),
            name: "Max",
            age: 4,
            breed: "German Shepherd",
            bio: "Loyal companion looking for adventure buddies. Love hiking and swimming!",
            photos: ["max-profile"],
            distance: 5.8,
            energyLevel: .high,
            size: .large,
            traits: ["Intelligent", "Protective", "Active"],
            favoriteTreats: "Beef jerky",
            isVerified: true,
            ownerId: UUID(),
            gender: .male,
            weight: 80.0,
            createdAt: Date(),
            updatedAt: Date()
        )
    ]
}
