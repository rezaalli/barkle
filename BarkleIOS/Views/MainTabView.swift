import SwiftUI

struct MainTabView: View {
    @State private var selectedTab = 0
    @StateObject private var discoveryViewModel = DiscoveryViewModel()
    @StateObject private var matchesViewModel = MatchesViewModel()
    
    var body: some View {
        TabView(selection: $selectedTab) {
            // Discovery Tab
            DiscoveryView()
                .environmentObject(discoveryViewModel)
                .tabItem {
                    Label("Discover", systemImage: "flame.fill")
                }
                .tag(0)
            
            // Matches Tab
            MatchesView()
                .environmentObject(matchesViewModel)
                .tabItem {
                    Label("Matches", systemImage: "heart.fill")
                }
                .badge(matchesViewModel.stats?.newMatches ?? 0)
                .tag(1)
            
            // Playdates Tab
            PlaydatesView()
                .tabItem {
                    Label("Playdates", systemImage: "calendar")
                }
                .tag(2)
            
            // Profile Tab
            ProfileView()
                .tabItem {
                    Label("Profile", systemImage: "person.fill")
                }
                .tag(3)
        }
        .tint(.orange)
    }
}

#Preview {
    MainTabView()
        .environmentObject(AuthViewModel())
}
