import SwiftUI

struct ChatView: View {
    let match: Match
    @StateObject private var viewModel = ChatViewModel()
    @EnvironmentObject var authViewModel: AuthViewModel
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        VStack(spacing: 0) {
            // Messages List
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(spacing: 12) {
                        ForEach(viewModel.messages) { message in
                            MessageBubble(
                                message: message,
                                isSentByCurrentUser: message.senderId == authViewModel.user?.id
                            )
                            .id(message.id)
                        }
                    }
                    .padding()
                }
                .onChange(of: viewModel.messages.count) { _, _ in
                    if let lastMessage = viewModel.messages.last {
                        withAnimation {
                            proxy.scrollTo(lastMessage.id, anchor: .bottom)
                        }
                    }
                }
            }
            
            // Message Input
            MessageInputView(
                text: $viewModel.messageText,
                onSend: {
                    Task {
                        await viewModel.sendMessage()
                    }
                },
                quickResponses: viewModel.quickResponses,
                onQuickResponse: { response in
                    Task {
                        await viewModel.sendQuickResponse(response)
                    }
                }
            )
        }
        .navigationTitle(match.matchedDog?.name ?? "Chat")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                if let dog = match.matchedDog {
                    NavigationLink {
                        DogDetailView(dog: dog)
                    } label: {
                        AsyncImage(url: URL(string: dog.primaryPhoto)) { phase in
                            switch phase {
                            case .empty:
                                ProgressView()
                            case .success(let image):
                                image
                                    .resizable()
                                    .aspectRatio(contentMode: .fill)
                            case .failure:
                                Image(systemName: "photo")
                            @unknown default:
                                Image(systemName: "photo")
                            }
                        }
                        .frame(width: 36, height: 36)
                        .clipShape(Circle())
                    }
                }
            }
        }
        .task {
            if let userId = authViewModel.user?.id {
                await viewModel.loadMessages(matchId: match.id, userId: userId)
            }
        }
        .onDisappear {
            viewModel.cleanup()
        }
    }
}

struct MessageBubble: View {
    let message: Message
    let isSentByCurrentUser: Bool
    
    var body: some View {
        HStack {
            if isSentByCurrentUser {
                Spacer()
            }
            
            VStack(alignment: isSentByCurrentUser ? .trailing : .leading, spacing: 4) {
                Text(message.content)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .background(isSentByCurrentUser ? Color.orange : Color(.systemGray5))
                    .foregroundColor(isSentByCurrentUser ? .white : .primary)
                    .cornerRadius(20)
                
                Text(message.timeString)
                    .font(.caption2)
                    .foregroundColor(.secondary)
                    .padding(.horizontal, 4)
            }
            .frame(maxWidth: 280, alignment: isSentByCurrentUser ? .trailing : .leading)
            
            if !isSentByCurrentUser {
                Spacer()
            }
        }
    }
}

struct MessageInputView: View {
    @Binding var text: String
    let onSend: () -> Void
    let quickResponses: [String]
    let onQuickResponse: (String) -> Void
    @State private var showQuickResponses = false
    @FocusState private var isInputFocused: Bool
    
    var body: some View {
        VStack(spacing: 0) {
            Divider()
            
            // Quick Responses
            if showQuickResponses && !quickResponses.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(quickResponses, id: \.self) { response in
                            Button {
                                onQuickResponse(response)
                                showQuickResponses = false
                            } label: {
                                Text(response)
                                    .font(.caption)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 6)
                                    .background(Color(.systemGray6))
                                    .foregroundColor(.primary)
                                    .cornerRadius(16)
                            }
                        }
                    }
                    .padding(.horizontal)
                }
                .padding(.vertical, 8)
                .background(Color(.systemGray6).opacity(0.5))
            }
            
            // Input Field
            HStack(spacing: 12) {
                // Quick Response Toggle
                Button {
                    showQuickResponses.toggle()
                } label: {
                    Image(systemName: "plus.circle.fill")
                        .font(.title2)
                        .foregroundColor(.orange)
                }
                
                // Text Field
                TextField("Message...", text: $text, axis: .vertical)
                    .textFieldStyle(PlainTextFieldStyle())
                    .padding(.horizontal, 12)
                    .padding(.vertical, 8)
                    .background(Color(.systemGray6))
                    .cornerRadius(20)
                    .lineLimit(1...5)
                    .focused($isInputFocused)
                
                // Send Button
                Button {
                    onSend()
                    showQuickResponses = false
                } label: {
                    Image(systemName: "arrow.up.circle.fill")
                        .font(.title2)
                        .foregroundColor(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? .gray : .orange)
                }
                .disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            .padding()
            .background(Color(.systemBackground))
        }
    }
}

struct DogDetailView: View {
    let dog: Dog
    
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                // Photos
                TabView {
                    ForEach(dog.photos, id: \.self) { photoUrl in
                        AsyncImage(url: URL(string: photoUrl)) { phase in
                            switch phase {
                            case .empty:
                                ProgressView()
                            case .success(let image):
                                image
                                    .resizable()
                                    .aspectRatio(contentMode: .fill)
                            case .failure:
                                Image(systemName: "photo")
                            @unknown default:
                                Image(systemName: "photo")
                            }
                        }
                    }
                }
                .frame(height: 400)
                .tabViewStyle(.page(indexDisplayMode: .always))
                
                VStack(alignment: .leading, spacing: 16) {
                    // Name and Age
                    HStack {
                        Text(dog.name)
                            .font(.largeTitle)
                            .fontWeight(.bold)
                        
                        Text(dog.displayAge)
                            .font(.title2)
                            .foregroundColor(.secondary)
                        
                        if dog.isVerified {
                            Image(systemName: "checkmark.seal.fill")
                                .foregroundColor(.blue)
                        }
                    }
                    
                    // Breed
                    Text(dog.breed)
                        .font(.title3)
                        .foregroundColor(.secondary)
                    
                    Divider()
                    
                    // Details
                    VStack(alignment: .leading, spacing: 12) {
                        DetailRow(icon: "pawprint.fill", title: "Size", value: dog.size.displayName)
                        DetailRow(icon: "bolt.fill", title: "Energy", value: dog.energyLevel.displayName)
                        if let distance = dog.distance {
                            DetailRow(icon: "location.fill", title: "Distance", value: dog.displayDistance)
                        }
                    }
                    
                    Divider()
                    
                    // Bio
                    VStack(alignment: .leading, spacing: 8) {
                        Text("About")
                            .font(.headline)
                        
                        Text(dog.bio)
                            .font(.body)
                            .foregroundColor(.secondary)
                    }
                    
                    // Traits
                    if !dog.traits.isEmpty {
                        Divider()
                        
                        VStack(alignment: .leading, spacing: 12) {
                            Text("Personality")
                                .font(.headline)
                            
                            FlowLayout(spacing: 8) {
                                ForEach(dog.traits, id: \.self) { trait in
                                    Text(trait)
                                        .font(.subheadline)
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 6)
                                        .background(Color.orange.opacity(0.2))
                                        .foregroundColor(.orange)
                                        .cornerRadius(16)
                                }
                            }
                        }
                    }
                }
                .padding()
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct DetailRow: View {
    let icon: String
    let title: String
    let value: String
    
    var body: some View {
        HStack {
            Image(systemName: icon)
                .foregroundColor(.orange)
                .frame(width: 24)
            
            Text(title)
                .font(.subheadline)
                .foregroundColor(.secondary)
                .frame(width: 80, alignment: .leading)
            
            Text(value)
                .font(.subheadline)
            
            Spacer()
        }
    }
}

// Simple Flow Layout for wrapping content
struct FlowLayout: Layout {
    var spacing: CGFloat = 8
    
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let rows = arrangeSubviews(proposal: proposal, subviews: subviews)
        let height = rows.reduce(0) { $0 + $1.height + spacing } - spacing
        return CGSize(width: proposal.width ?? 0, height: height)
    }
    
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let rows = arrangeSubviews(proposal: proposal, subviews: subviews)
        var y = bounds.minY
        
        for row in rows {
            var x = bounds.minX
            for (subview, width) in zip(row.subviews, row.widths) {
                subview.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(width: width, height: row.height))
                x += width + spacing
            }
            y += row.height + spacing
        }
    }
    
    private func arrangeSubviews(proposal: ProposedViewSize, subviews: Subviews) -> [(subviews: [LayoutSubview], widths: [CGFloat], height: CGFloat)] {
        var rows: [(subviews: [LayoutSubview], widths: [CGFloat], height: CGFloat)] = []
        var currentRow: [LayoutSubview] = []
        var currentWidths: [CGFloat] = []
        var currentWidth: CGFloat = 0
        var maxHeight: CGFloat = 0
        let maxWidth = proposal.width ?? 0
        
        for subview in subviews {
            let size = subview.sizeThatFits(.unspecified)
            
            if currentWidth + size.width > maxWidth && !currentRow.isEmpty {
                rows.append((currentRow, currentWidths, maxHeight))
                currentRow = []
                currentWidths = []
                currentWidth = 0
                maxHeight = 0
            }
            
            currentRow.append(subview)
            currentWidths.append(size.width)
            currentWidth += size.width + spacing
            maxHeight = max(maxHeight, size.height)
        }
        
        if !currentRow.isEmpty {
            rows.append((currentRow, currentWidths, maxHeight))
        }
        
        return rows
    }
}

#Preview {
    NavigationStack {
        ChatView(match: Match.mock)
            .environmentObject(AuthViewModel())
    }
}
