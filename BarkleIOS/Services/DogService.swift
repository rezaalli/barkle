import Foundation
import Supabase

class DogService {
    static let shared = DogService()
    private let supabase = SupabaseService.shared
    
    private init() {}
    
    // MARK: - Fetch Dogs for Discovery
    func fetchDiscoveryDogs(limit: Int = 20, offset: Int = 0) async throws -> [Dog] {
        let response: [Dog] = try await supabase.database
            .from("dog_profiles")
            .select()
            .eq("is_verified", value: true)
            .limit(limit)
            .offset(offset)
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Fetch User's Dogs
    func fetchUserDogs(userId: UUID) async throws -> [Dog] {
        let response: [Dog] = try await supabase.database
            .from("dog_profiles")
            .select()
            .eq("owner_id", value: userId.uuidString)
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Fetch Single Dog
    func fetchDog(id: UUID) async throws -> Dog {
        let response: Dog = try await supabase.database
            .from("dog_profiles")
            .select()
            .eq("id", value: id.uuidString)
            .single()
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Create Dog Profile
    func createDogProfile(_ dog: Dog) async throws -> Dog {
        let response: Dog = try await supabase.database
            .from("dog_profiles")
            .insert(dog)
            .select()
            .single()
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Update Dog Profile
    func updateDogProfile(_ dog: Dog) async throws -> Dog {
        let response: Dog = try await supabase.database
            .from("dog_profiles")
            .update(dog)
            .eq("id", value: dog.id.uuidString)
            .select()
            .single()
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Delete Dog Profile
    func deleteDogProfile(id: UUID) async throws {
        try await supabase.database
            .from("dog_profiles")
            .delete()
            .eq("id", value: id.uuidString)
            .execute()
    }
    
    // MARK: - Record Swipe Action
    func recordSwipe(userDogId: UUID, targetDogId: UUID, action: SwipeAction) async throws -> Match? {
        // Insert swipe record
        let swipe = [
            "user_dog_id": userDogId.uuidString,
            "target_dog_id": targetDogId.uuidString,
            "action": action.rawValue,
            "created_at": ISO8601DateFormatter().string(from: Date())
        ]
        
        try await supabase.database
            .from("swipes")
            .insert(swipe)
            .execute()
        
        // Check for mutual match
        if action == .like || action == .superlike {
            return try await checkForMatch(userDogId: userDogId, targetDogId: targetDogId)
        }
        
        return nil
    }
    
    // MARK: - Check for Mutual Match
    private func checkForMatch(userDogId: UUID, targetDogId: UUID) async throws -> Match? {
        // Check if the other dog also liked this dog
        let response: [[String: Any]] = try await supabase.database
            .from("swipes")
            .select()
            .eq("user_dog_id", value: targetDogId.uuidString)
            .eq("target_dog_id", value: userDogId.uuidString)
            .in("action", values: ["like", "superlike"])
            .execute()
            .value
        
        if !response.isEmpty {
            // Create match
            return try await createMatch(userDogId: userDogId, matchedDogId: targetDogId)
        }
        
        return nil
    }
    
    // MARK: - Create Match
    private func createMatch(userDogId: UUID, matchedDogId: UUID) async throws -> Match {
        let match = [
            "user_dog_id": userDogId.uuidString,
            "matched_dog_id": matchedDogId.uuidString,
            "matched_at": ISO8601DateFormatter().string(from: Date()),
            "is_new_match": true,
            "status": "new"
        ]
        
        let response: Match = try await supabase.database
            .from("matches")
            .insert(match)
            .select()
            .single()
            .execute()
            .value
        
        return response
    }
    
    enum SwipeAction: String {
        case like
        case dislike
        case superlike
    }
}
