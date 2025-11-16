import Foundation
import SwiftUI
import Supabase

@MainActor
class AuthViewModel: ObservableObject {
    @Published var session: Session?
    @Published var user: User?
    @Published var isLoading = false
    @Published var error: String?
    @Published var isAuthenticated = false
    
    private let authService = AuthService.shared
    
    init() {
        Task {
            await checkSession()
        }
    }
    
    // MARK: - Check Session
    func checkSession() async {
        isLoading = true
        defer { isLoading = false }
        
        do {
            session = try await authService.getCurrentSession()
            isAuthenticated = session != nil
            
            if let session = session {
                // Fetch user profile
                await fetchUserProfile(userId: session.user.id)
            }
        } catch {
            print("Session check failed: \(error)")
            isAuthenticated = false
        }
    }
    
    // MARK: - Sign Up
    func signUp(email: String, password: String, fullName: String?) async {
        isLoading = true
        error = nil
        defer { isLoading = false }
        
        do {
            session = try await authService.signUp(
                email: email,
                password: password,
                fullName: fullName
            )
            isAuthenticated = true
            
            // Create user profile
            if let session = session {
                await createUserProfile(userId: session.user.id, email: email, fullName: fullName)
            }
        } catch let authError as AuthError {
            error = authError.errorDescription
        } catch {
            error = "An unexpected error occurred"
        }
    }
    
    // MARK: - Sign In
    func signIn(email: String, password: String) async {
        isLoading = true
        error = nil
        defer { isLoading = false }
        
        do {
            session = try await authService.signIn(email: email, password: password)
            isAuthenticated = true
            
            if let session = session {
                await fetchUserProfile(userId: session.user.id)
            }
        } catch let authError as AuthError {
            error = authError.errorDescription
        } catch {
            error = "An unexpected error occurred"
        }
    }
    
    // MARK: - Sign Out
    func signOut() async {
        isLoading = true
        defer { isLoading = false }
        
        do {
            try await authService.signOut()
            session = nil
            user = nil
            isAuthenticated = false
        } catch {
            error = "Failed to sign out"
        }
    }
    
    // MARK: - Reset Password
    func resetPassword(email: String) async {
        isLoading = true
        error = nil
        defer { isLoading = false }
        
        do {
            try await authService.resetPassword(email: email)
            error = nil // Success - maybe show a success message differently
        } catch {
            error = "Failed to send reset email"
        }
    }
    
    // MARK: - Fetch User Profile
    private func fetchUserProfile(userId: UUID) async {
        do {
            let response: User = try await SupabaseService.shared.database
                .from("users")
                .select()
                .eq("id", value: userId.uuidString)
                .single()
                .execute()
                .value
            
            user = response
        } catch {
            print("Failed to fetch user profile: \(error)")
        }
    }
    
    // MARK: - Create User Profile
    private func createUserProfile(userId: UUID, email: String, fullName: String?) async {
        do {
            let newUser = [
                "id": userId.uuidString,
                "email": email,
                "full_name": fullName ?? "",
                "is_verified": false,
                "is_premium": false,
                "notifications_enabled": true,
                "show_online_status": true,
                "max_distance": 25.0,
                "created_at": ISO8601DateFormatter().string(from: Date())
            ] as [String : Any]
            
            let response: User = try await SupabaseService.shared.database
                .from("users")
                .insert(newUser)
                .select()
                .single()
                .execute()
                .value
            
            user = response
        } catch {
            print("Failed to create user profile: \(error)")
        }
    }
    
    // MARK: - Validation
    func validateEmail(_ email: String) -> Bool {
        let emailRegex = "[A-Z0-9a-z._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,64}"
        let emailPredicate = NSPredicate(format:"SELF MATCHES %@", emailRegex)
        return emailPredicate.evaluate(with: email)
    }
    
    func validatePassword(_ password: String) -> Bool {
        return password.count >= 8
    }
}
