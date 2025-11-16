import Foundation
import Supabase
import Combine

class MessageService: ObservableObject {
    static let shared = MessageService()
    private let supabase = SupabaseService.shared
    
    @Published var messages: [Message] = []
    private var realtimeChannel: RealtimeChannelV2?
    
    private init() {}
    
    // MARK: - Fetch Messages
    func fetchMessages(matchId: UUID) async throws -> [Message] {
        let response: [Message] = try await supabase.database
            .from("messages")
            .select()
            .eq("match_id", value: matchId.uuidString)
            .order("created_at", ascending: true)
            .execute()
            .value
        
        return response
    }
    
    // MARK: - Send Message
    func sendMessage(matchId: UUID, senderId: UUID, content: String, type: Message.MessageType = .text) async throws -> Message {
        let message = [
            "match_id": matchId.uuidString,
            "sender_id": senderId.uuidString,
            "content": content,
            "message_type": type.rawValue,
            "is_read": false,
            "created_at": ISO8601DateFormatter().string(from: Date())
        ] as [String : Any]
        
        let response: Message = try await supabase.database
            .from("messages")
            .insert(message)
            .select()
            .single()
            .execute()
            .value
        
        // Update match's last_message_at
        try await updateMatchLastMessage(matchId: matchId)
        
        return response
    }
    
    // MARK: - Mark Messages as Read
    func markMessagesAsRead(matchId: UUID, userId: UUID) async throws {
        try await supabase.database
            .from("messages")
            .update(["is_read": true])
            .eq("match_id", value: matchId.uuidString)
            .neq("sender_id", value: userId.uuidString)
            .execute()
    }
    
    // MARK: - Subscribe to Real-time Messages
    func subscribeToMessages(matchId: UUID, onMessage: @escaping (Message) -> Void) {
        let channelId = "messages:\(matchId.uuidString)"
        
        realtimeChannel = supabase.realtime.channel(channelId)
        
        realtimeChannel?.on(
            .postgresChanges(
                event: .insert,
                schema: "public",
                table: "messages",
                filter: "match_id=eq.\(matchId.uuidString)"
            )
        ) { payload in
            if let message = try? JSONDecoder().decode(Message.self, from: payload.rawMessage) {
                onMessage(message)
            }
        }
        
        Task {
            try? await realtimeChannel?.subscribe()
        }
    }
    
    // MARK: - Unsubscribe from Messages
    func unsubscribeFromMessages() {
        Task {
            try? await realtimeChannel?.unsubscribe()
            realtimeChannel = nil
        }
    }
    
    // MARK: - Delete Message
    func deleteMessage(id: UUID) async throws {
        try await supabase.database
            .from("messages")
            .delete()
            .eq("id", value: id.uuidString)
            .execute()
    }
    
    // MARK: - Update Match Last Message Time
    private func updateMatchLastMessage(matchId: UUID) async throws {
        try await supabase.database
            .from("matches")
            .update([
                "last_message_at": ISO8601DateFormatter().string(from: Date()),
                "message_count": "message_count + 1"
            ])
            .eq("id", value: matchId.uuidString)
            .execute()
    }
}
