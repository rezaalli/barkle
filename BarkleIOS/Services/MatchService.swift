import Foundation
import Supabase

class MatchService {
    static let shared = MatchService()
    private let supabase = SupabaseService.shared
    
    private init() {}
    
    // MARK: - Fetch User Matches
    func fetchMatches(userDogId: UUID) async throws -> [Match] {
        let response: [Match] = try await supabase.database
            .from("matches")
            .select("""
                *,
                matched_dog:dog_profiles!matched_dog_id(*)
            """)
            .eq("user_dog_id", value: userDogId.uuidString)
            .order("matched_at", ascending: false)
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Fetch Single Match
    func fetchMatch(id: UUID) async throws -> Match {
        let response: Match = try await supabase.database
            .from("matches")
            .select("""
                *,
                matched_dog:dog_profiles!matched_dog_id(*)
            """)
            .eq("id", value: id.uuidString)
            .single()
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Update Match Status
    func updateMatchStatus(matchId: UUID, status: Match.MatchStatus) async throws {
        try await supabase.database
            .from("matches")
            .update(["status": status.rawValue])
            .eq("id", value: matchId.uuidString)
            .execute()
    }
    
    // MARK: - Mark Match as Read
    func markMatchAsRead(matchId: UUID) async throws {
        try await supabase.database
            .from("matches")
            .update(["is_new_match": false])
            .eq("id", value: matchId.uuidString)
            .execute()
    }
    
    // MARK: - Unmatch
    func unmatch(matchId: UUID) async throws {
        try await supabase.database
            .from("matches")
            .delete()
            .eq("id", value: matchId.uuidString)
            .execute()
    }
    
    // MARK: - Fetch Match Stats
    func fetchMatchStats(userDogId: UUID) async throws -> MatchStats {
        let matches = try await fetchMatches(userDogId: userDogId)
        
        let newMatches = matches.filter { $0.isNewMatch }.count
        let scheduledPlaydates = matches.filter { $0.status == .playdateScheduled }.count
        
        return MatchStats(
            newMatches: newMatches,
            totalMatches: matches.count,
            scheduledPlaydates: scheduledPlaydates
        )
    }
}

struct MatchStats {
    let newMatches: Int
    let totalMatches: Int
    let scheduledPlaydates: Int
}
