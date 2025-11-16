import Foundation
import SwiftUI
import Combine

@MainActor
class ChatViewModel: ObservableObject {
    @Published var messages: [Message] = []
    @Published var messageText = ""
    @Published var isLoading = false
    @Published var error: String?
    @Published var isTyping = false
    
    private let messageService = MessageService.shared
    private var currentMatchId: UUID?
    private var currentUserId: UUID?
    private var cancellables = Set<AnyCancellable>()
    
    // MARK: - Load Messages
    func loadMessages(matchId: UUID, userId: UUID) async {
        isLoading = true
        error = nil
        currentMatchId = matchId
        currentUserId = userId
        defer { isLoading = false }
        
        do {
            messages = try await messageService.fetchMessages(matchId: matchId)
            
            // Mark messages as read
            await markMessagesAsRead()
            
            // Subscribe to real-time updates
            subscribeToMessages()
        } catch {
            self.error = "Failed to load messages: \(error.localizedDescription)"
        }
    }
    
    // MARK: - Send Message
    func sendMessage() async {
        guard !messageText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
              let matchId = currentMatchId,
              let userId = currentUserId else { return }
        
        let content = messageText
        messageText = "" // Clear immediately for better UX
        
        do {
            let message = try await messageService.sendMessage(
                matchId: matchId,
                senderId: userId,
                content: content
            )
            
            // Message will be added via real-time subscription
            // But add locally as fallback
            if !messages.contains(where: { $0.id == message.id }) {
                messages.append(message)
            }
        } catch {
            self.error = "Failed to send message"
            messageText = content // Restore on error
        }
    }
    
    // MARK: - Subscribe to Real-time Messages
    private func subscribeToMessages() {
        guard let matchId = currentMatchId else { return }
        
        messageService.subscribeToMessages(matchId: matchId) { [weak self] newMessage in
            Task { @MainActor in
                guard let self = self else { return }
                
                // Add message if not already in list
                if !self.messages.contains(where: { $0.id == newMessage.id }) {
                    self.messages.append(newMessage)
                    
                    // Mark as read if sent by other user
                    if newMessage.senderId != self.currentUserId {
                        await self.markMessagesAsRead()
                    }
                }
            }
        }
    }
    
    // MARK: - Mark Messages as Read
    private func markMessagesAsRead() async {
        guard let matchId = currentMatchId,
              let userId = currentUserId else { return }
        
        do {
            try await messageService.markMessagesAsRead(matchId: matchId, userId: userId)
            
            // Update local state
            for index in messages.indices {
                if messages[index].senderId != userId {
                    messages[index].isRead = true
                }
            }
        } catch {
            print("Failed to mark messages as read: \(error)")
        }
    }
    
    // MARK: - Cleanup
    func cleanup() {
        messageService.unsubscribeFromMessages()
        messages = []
        currentMatchId = nil
        currentUserId = nil
    }
    
    // MARK: - Quick Responses
    let quickResponses = [
        "That sounds great! 🐕",
        "When works for you?",
        "Let's set up a playdate!",
        "See you there! 🎾"
    ]
    
    func sendQuickResponse(_ response: String) async {
        messageText = response
        await sendMessage()
    }
}
