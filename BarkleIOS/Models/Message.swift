import Foundation

struct Message: Codable, Identifiable, Hashable {
    let id: UUID
    let matchId: UUID
    let senderId: UUID
    let content: String
    let createdAt: Date
    var isRead: Bool
    let messageType: MessageType
    let imageUrl: String?
    
    enum MessageType: String, Codable {
        case text = "text"
        case image = "image"
        case playdateRequest = "playdate_request"
        case system = "system"
    }
    
    var isSentByCurrentUser: Bool {
        // This will be set by the view model based on current user ID
        false
    }
    
    var timeString: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm"
        return formatter.string(from: createdAt)
    }
}

// MARK: - Mock Data
extension Message {
    static let mock = Message(
        id: UUID(),
        matchId: UUID(),
        senderId: UUID(),
        content: "Hey! Would love to arrange a playdate!",
        createdAt: Date(),
        isRead: false,
        messageType: .text,
        imageUrl: nil
    )
    
    static let mockConversation: [Message] = [
        Message(
            id: UUID(),
            matchId: UUID(),
            senderId: UUID(),
            content: "Hi! Buddy looks so friendly!",
            createdAt: Date().addingTimeInterval(-3600),
            isRead: true,
            messageType: .text,
            imageUrl: nil
        ),
        Message(
            id: UUID(),
            matchId: UUID(),
            senderId: UUID(),
            content: "Thanks! Bella is adorable too! 🐕",
            createdAt: Date().addingTimeInterval(-3500),
            isRead: true,
            messageType: .text,
            imageUrl: nil
        ),
        Message(
            id: UUID(),
            matchId: UUID(),
            senderId: UUID(),
            content: "Would they like to meet up at the dog park this weekend?",
            createdAt: Date().addingTimeInterval(-1800),
            isRead: true,
            messageType: .text,
            imageUrl: nil
        ),
        Message(
            id: UUID(),
            matchId: UUID(),
            senderId: UUID(),
            content: "That sounds perfect! Saturday afternoon?",
            createdAt: Date().addingTimeInterval(-300),
            isRead: false,
            messageType: .text,
            imageUrl: nil
        )
    ]
}
