import Foundation
import SwiftUI

@MainActor
class MatchesViewModel: ObservableObject {
    @Published var matches: [Match] = []
    @Published var filteredMatches: [Match] = []
    @Published var isLoading = false
    @Published var error: String?
    @Published var selectedFilter: MatchFilter = .all
    @Published var stats: MatchStats?
    
    private let matchService = MatchService.shared
    private var currentUserDogId: UUID?
    
    enum MatchFilter: String, CaseIterable {
        case all = "All"
        case new = "New"
        case chatting = "Chatting"
        case playdates = "Playdates"
        
        var icon: String {
            switch self {
            case .all: return "heart.fill"
            case .new: return "sparkles"
            case .chatting: return "message.fill"
            case .playdates: return "calendar"
            }
        }
    }
    
    // MARK: - Load Matches
    func loadMatches(userDogId: UUID) async {
        isLoading = true
        error = nil
        currentUserDogId = userDogId
        defer { isLoading = false }
        
        do {
            matches = try await matchService.fetchMatches(userDogId: userDogId)
            applyFilter()
            await loadStats(userDogId: userDogId)
        } catch {
            self.error = "Failed to load matches: \(error.localizedDescription)"
        }
    }
    
    // MARK: - Load Stats
    private func loadStats(userDogId: UUID) async {
        do {
            stats = try await matchService.fetchMatchStats(userDogId: userDogId)
        } catch {
            print("Failed to load stats: \(error)")
        }
    }
    
    // MARK: - Refresh
    func refresh() async {
        guard let userDogId = currentUserDogId else { return }
        await loadMatches(userDogId: userDogId)
    }
    
    // MARK: - Apply Filter
    func applyFilter() {
        switch selectedFilter {
        case .all:
            filteredMatches = matches
        case .new:
            filteredMatches = matches.filter { $0.isNewMatch || $0.status == .new }
        case .chatting:
            filteredMatches = matches.filter { $0.status == .chatting }
        case .playdates:
            filteredMatches = matches.filter { $0.status == .playdateScheduled }
        }
    }
    
    // MARK: - Update Match Status
    func updateMatchStatus(matchId: UUID, status: Match.MatchStatus) async {
        do {
            try await matchService.updateMatchStatus(matchId: matchId, status: status)
            
            // Update local state
            if let index = matches.firstIndex(where: { $0.id == matchId }) {
                matches[index].status = status
                applyFilter()
            }
        } catch {
            print("Failed to update match status: \(error)")
        }
    }
    
    // MARK: - Mark as Read
    func markAsRead(matchId: UUID) async {
        do {
            try await matchService.markMatchAsRead(matchId: matchId)
            
            if let index = matches.firstIndex(where: { $0.id == matchId }) {
                matches[index].isNewMatch = false
                applyFilter()
            }
        } catch {
            print("Failed to mark match as read: \(error)")
        }
    }
    
    // MARK: - Unmatch
    func unmatch(matchId: UUID) async {
        do {
            try await matchService.unmatch(matchId: matchId)
            matches.removeAll { $0.id == matchId }
            applyFilter()
            
            if let userDogId = currentUserDogId {
                await loadStats(userDogId: userDogId)
            }
        } catch {
            self.error = "Failed to unmatch: \(error.localizedDescription)"
        }
    }
}
