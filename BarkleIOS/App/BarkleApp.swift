import SwiftUI
import Supabase

@main
struct BarkleApp: App {
    @StateObject private var authViewModel = AuthViewModel()
    
    init() {
        // Initialize Supabase client
        SupabaseService.shared.initialize()
    }
    
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(authViewModel)
                .onAppear {
                    Task {
                        await authViewModel.checkSession()
                    }
                }
        }
    }
}
