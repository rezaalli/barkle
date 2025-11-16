import Foundation

struct Match: Codable, Identifiable, Hashable {
    let id: UUID
    let userDogId: UUID
    let matchedDogId: UUID
    let matchedAt: Date
    var lastMessageAt: Date?
    var isNewMatch: Bool
    var hasUnreadMessages: Bool
    var messageCount: Int
    var status: MatchStatus
    var playdateInfo: PlaydateInfo?
    var isSuperLike: Bool
    
    // Joined data (not stored in this table)
    var matchedDog: Dog?
    
    enum MatchStatus: String, Codable, CaseIterable {
        case new = "new"
        case chatting = "chatting"
        case playdateScheduled = "playdate_scheduled"
        case superLike = "super_like"
        case inactive = "inactive"
        
        var displayName: String {
            switch self {
            case .new: return "New Match"
            case .chatting: return "Chatting"
            case .playdateScheduled: return "Playdate Scheduled"
            case .superLike: return "Super Like"
            case .inactive: return "Inactive"
            }
        }
        
        var icon: String {
            switch self {
            case .new: return "✨"
            case .chatting: return "💬"
            case .playdateScheduled: return "📅"
            case .superLike: return "⭐"
            case .inactive: return "💤"
            }
        }
    }
    
    var timeAgo: String {
        let interval = Date().timeIntervalSince(lastMessageAt ?? matchedAt)
        
        if interval < 60 {
            return "Just now"
        } else if interval < 3600 {
            let minutes = Int(interval / 60)
            return "\(minutes)m ago"
        } else if interval < 86400 {
            let hours = Int(interval / 3600)
            return "\(hours)h ago"
        } else {
            let days = Int(interval / 86400)
            return "\(days)d ago"
        }
    }
}

struct PlaydateInfo: Codable, Hashable {
    let scheduledFor: Date
    let location: String
    let status: PlaydateStatus
    let notes: String?
    
    enum PlaydateStatus: String, Codable {
        case confirmed = "confirmed"
        case pending = "pending"
        case completed = "completed"
        case cancelled = "cancelled"
    }
}

// MARK: - Mock Data
extension Match {
    static let mock = Match(
        id: UUID(),
        userDogId: UUID(),
        matchedDogId: UUID(),
        matchedAt: Date().addingTimeInterval(-3600),
        lastMessageAt: Date().addingTimeInterval(-300),
        isNewMatch: true,
        hasUnreadMessages: true,
        messageCount: 5,
        status: .chatting,
        playdateInfo: nil,
        isSuperLike: false,
        matchedDog: Dog.mock
    )
    
    static let mockList: [Match] = [
        mock,
        Match(
            id: UUID(),
            userDogId: UUID(),
            matchedDogId: UUID(),
            matchedAt: Date().addingTimeInterval(-86400),
            lastMessageAt: Date().addingTimeInterval(-7200),
            isNewMatch: false,
            hasUnreadMessages: false,
            messageCount: 15,
            status: .playdateScheduled,
            playdateInfo: PlaydateInfo(
                scheduledFor: Date().addingTimeInterval(86400),
                location: "Central Park Dog Run",
                status: .confirmed,
                notes: "Looking forward to it!"
            ),
            isSuperLike: true,
            matchedDog: Dog.mockList[1]
        )
    ]
}
