import SwiftUI

struct PlaydatesView: View {
    @State private var playdates: [Playdate] = []
    @State private var selectedTab: PlaydateTab = .upcoming
    
    enum PlaydateTab: String, CaseIterable {
        case upcoming = "Upcoming"
        case past = "Past"
    }
    
    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // Tab Selector
                Picker("Playdates", selection: $selectedTab) {
                    ForEach(PlaydateTab.allCases, id: \.self) { tab in
                        Text(tab.rawValue).tag(tab)
                    }
                }
                .pickerStyle(.segmented)
                .padding()
                
                // Content
                if playdates.isEmpty {
                    EmptyPlaydatesView(tab: selectedTab)
                } else {
                    playdatesList
                }
            }
            .navigationTitle("Playdates")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        // Schedule new playdate
                    } label: {
                        Image(systemName: "plus")
                            .foregroundColor(.orange)
                    }
                }
            }
        }
    }
    
    private var playdatesList: some View {
        ScrollView {
            LazyVStack(spacing: 16) {
                ForEach(playdates) { playdate in
                    PlaydateCardView(playdate: playdate)
                }
            }
            .padding()
        }
    }
}

struct Playdate: Identifiable {
    let id = UUID()
    let dogName: String
    let dogPhoto: String
    let date: Date
    let location: String
    let status: String
}

struct PlaydateCardView: View {
    let playdate: Playdate
    
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                AsyncImage(url: URL(string: playdate.dogPhoto)) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
                    default:
                        Color.gray.opacity(0.3)
                    }
                }
                .frame(width: 60, height: 60)
                .clipShape(Circle())
                
                VStack(alignment: .leading, spacing: 4) {
                    Text("Playdate with \(playdate.dogName)")
                        .font(.headline)
                    
                    HStack {
                        Image(systemName: "calendar")
                        Text(playdate.date, style: .date)
                        Text(playdate.date, style: .time)
                    }
                    .font(.caption)
                    .foregroundColor(.secondary)
                }
                
                Spacer()
            }
            
            Divider()
            
            HStack {
                Image(systemName: "location.fill")
                    .foregroundColor(.orange)
                Text(playdate.location)
                    .font(.subheadline)
            }
        }
        .padding()
        .background(Color(.systemBackground))
        .cornerRadius(16)
        .shadow(color: .black.opacity(0.05), radius: 8, x: 0, y: 2)
    }
}

struct EmptyPlaydatesView: View {
    let tab: PlaydatesView.PlaydateTab
    
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "calendar.badge.exclamationmark")
                .font(.system(size: 60))
                .foregroundColor(.gray.opacity(0.5))
            
            Text(tab == .upcoming ? "No Upcoming Playdates" : "No Past Playdates")
                .font(.headline)
            
            Text(tab == .upcoming ? "Schedule a playdate with your matches!" : "Your completed playdates will appear here")
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
        }
        .frame(maxHeight: .infinity)
    }
}

#Preview {
    PlaydatesView()
}
