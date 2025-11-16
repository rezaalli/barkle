import SwiftUI

struct MatchesView: View {
    @EnvironmentObject var matchesViewModel: MatchesViewModel
    @EnvironmentObject var authViewModel: AuthViewModel
    @State private var searchText = ""
    
    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // Stats Bar
                if let stats = matchesViewModel.stats {
                    StatsBarView(stats: stats)
                }
                
                // Filter Tabs
                filterTabs
                
                // Matches List
                if matchesViewModel.isLoading && matchesViewModel.matches.isEmpty {
                    ProgressView("Loading matches...")
                        .frame(maxHeight: .infinity)
                } else if matchesViewModel.filteredMatches.isEmpty {
                    EmptyMatchesView(filter: matchesViewModel.selectedFilter)
                } else {
                    matchesList
                }
            }
            .navigationTitle("Matches")
            .navigationBarTitleDisplayMode(.large)
            .refreshable {
                await matchesViewModel.refresh()
            }
            .task {
                if matchesViewModel.matches.isEmpty,
                   let userDog = authViewModel.user?.dogs.first {
                    await matchesViewModel.loadMatches(userDogId: userDog.id)
                }
            }
        }
    }
    
    private var filterTabs: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 12) {
                ForEach(MatchesViewModel.MatchFilter.allCases, id: \.self) { filter in
                    FilterChip(
                        title: filter.rawValue,
                        icon: filter.icon,
                        isSelected: matchesViewModel.selectedFilter == filter
                    ) {
                        matchesViewModel.selectedFilter = filter
                        matchesViewModel.applyFilter()
                    }
                }
            }
            .padding(.horizontal)
        }
        .padding(.vertical, 8)
        .background(Color(.systemBackground))
    }
    
    private var matchesList: some View {
        ScrollView {
            LazyVStack(spacing: 16) {
                ForEach(matchesViewModel.filteredMatches) { match in
                    NavigationLink {
                        ChatView(match: match)
                    } label: {
                        MatchCardView(match: match)
                    }
                    .buttonStyle(PlainButtonStyle())
                    .swipeActions(edge: .trailing, allowsFullSwipe: false) {
                        Button(role: .destructive) {
                            Task {
                                await matchesViewModel.unmatch(matchId: match.id)
                            }
                        } label: {
                            Label("Unmatch", systemImage: "xmark.circle")
                        }
                    }
                }
            }
            .padding()
        }
    }
}

struct StatsBarView: View {
    let stats: MatchStats
    
    var body: some View {
        HStack(spacing: 0) {
            StatItem(
                value: stats.newMatches,
                label: "New",
                color: .orange
            )
            
            Divider()
                .frame(height: 40)
            
            StatItem(
                value: stats.totalMatches,
                label: "Total",
                color: .blue
            )
            
            Divider()
                .frame(height: 40)
            
            StatItem(
                value: stats.scheduledPlaydates,
                label: "Playdates",
                color: .green
            )
        }
        .padding(.vertical, 12)
        .background(Color(.systemGray6))
    }
}

struct StatItem: View {
    let value: Int
    let label: String
    let color: Color
    
    var body: some View {
        VStack(spacing: 4) {
            Text("\(value)")
                .font(.title2)
                .fontWeight(.bold)
                .foregroundColor(color)
            
            Text(label)
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .frame(maxWidth: .infinity)
    }
}

struct FilterChip: View {
    let title: String
    let icon: String
    let isSelected: Bool
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            HStack(spacing: 6) {
                Image(systemName: icon)
                    .font(.caption)
                Text(title)
                    .font(.subheadline)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .background(isSelected ? Color.orange : Color(.systemGray6))
            .foregroundColor(isSelected ? .white : .primary)
            .cornerRadius(20)
        }
    }
}

struct MatchCardView: View {
    let match: Match
    
    var body: some View {
        HStack(spacing: 16) {
            // Dog Photo
            if let dog = match.matchedDog {
                AsyncImage(url: URL(string: dog.primaryPhoto)) { phase in
                    switch phase {
                    case .empty:
                        ProgressView()
                    case .success(let image):
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
                    case .failure:
                        placeholderImage
                    @unknown default:
                        placeholderImage
                    }
                }
                .frame(width: 80, height: 80)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                
                // Match Info
                VStack(alignment: .leading, spacing: 6) {
                    HStack {
                        Text(dog.name)
                            .font(.headline)
                        
                        if match.isNewMatch {
                            Text("NEW")
                                .font(.caption2)
                                .fontWeight(.bold)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(Color.orange)
                                .foregroundColor(.white)
                                .cornerRadius(4)
                        }
                        
                        if dog.isVerified {
                            Image(systemName: "checkmark.seal.fill")
                                .font(.caption)
                                .foregroundColor(.blue)
                        }
                    }
                    
                    Text("\(dog.breed) • \(dog.displayAge)")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                    
                    HStack {
                        Text(match.status.icon)
                        Text(match.status.displayName)
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                    
                    if match.hasUnreadMessages {
                        HStack {
                            Circle()
                                .fill(Color.orange)
                                .frame(width: 8, height: 8)
                            Text("New message")
                                .font(.caption)
                                .foregroundColor(.orange)
                        }
                    }
                }
                
                Spacer()
                
                // Time and Chevron
                VStack {
                    Text(match.timeAgo)
                        .font(.caption2)
                        .foregroundColor(.secondary)
                    
                    Spacer()
                    
                    Image(systemName: "chevron.right")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                .frame(height: 80)
            }
        }
        .padding()
        .background(Color(.systemBackground))
        .cornerRadius(16)
        .shadow(color: .black.opacity(0.05), radius: 8, x: 0, y: 2)
    }
    
    private var placeholderImage: some View {
        ZStack {
            Color.gray.opacity(0.3)
            Image(systemName: "photo")
                .foregroundColor(.gray)
        }
    }
}

struct EmptyMatchesView: View {
    let filter: MatchesViewModel.MatchFilter
    
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "heart.slash")
                .font(.system(size: 60))
                .foregroundColor(.gray.opacity(0.5))
            
            Text(emptyMessage)
                .font(.headline)
                .multilineTextAlignment(.center)
            
            Text(emptySubtext)
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
        }
        .frame(maxHeight: .infinity)
        .padding()
    }
    
    private var emptyMessage: String {
        switch filter {
        case .all:
            return "No matches yet"
        case .new:
            return "No new matches"
        case .chatting:
            return "No active conversations"
        case .playdates:
            return "No scheduled playdates"
        }
    }
    
    private var emptySubtext: String {
        switch filter {
        case .all:
            return "Start swiping to find your pup's perfect playmate!"
        case .new:
            return "Check back soon for new matches"
        case .chatting:
            return "Start a conversation with your matches"
        case .playdates:
            return "Schedule a playdate with your matches"
        }
    }
}

#Preview {
    MatchesView()
        .environmentObject(MatchesViewModel())
        .environmentObject(AuthViewModel())
}
