import Foundation
import Supabase

class SupabaseService {
    static let shared = SupabaseService()
    
    private var client: SupabaseClient!
    
    // Supabase configuration
    private let supabaseURL = "https://seybyyyasszmvwzrrjsv.supabase.co"
    private let supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNleWJ5eXlhc3N6bXZ3enJyanN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwMTE4MjgsImV4cCI6MjA3MjU4NzgyOH0.VJgP5Tf392NKg9oJsvBOK5ZH_U_wlsWo2WVnexpC7OU"
    
    private init() {}
    
    func initialize() {
        guard let url = URL(string: supabaseURL) else {
            fatalError("Invalid Supabase URL")
        }
        
        client = SupabaseClient(
            supabaseURL: url,
            supabaseKey: supabaseKey,
            options: SupabaseClientOptions(
                auth: .init(
                    storage: UserDefaultsAuthStorage(),
                    autoRefreshToken: true,
                    persistSession: true
                )
            )
        )
    }
    
    // MARK: - Auth
    var auth: AuthClient {
        client.auth
    }
    
    // MARK: - Database
    var database: PostgrestClient {
        client.postgrest
    }
    
    // MARK: - Storage
    var storage: StorageClient {
        client.storage
    }
    
    // MARK: - Realtime
    var realtime: RealtimeClient {
        client.realtime
    }
    
    // MARK: - Functions
    func invokeFunction(_ name: String, parameters: [String: Any]? = nil) async throws -> Data {
        try await client.functions.invoke(name, options: FunctionInvokeOptions(body: parameters))
    }
}

// MARK: - Custom Auth Storage using UserDefaults
class UserDefaultsAuthStorage: AuthStorage {
    private let key = "supabase.auth.token"
    
    func getItem(key: String) -> String? {
        UserDefaults.standard.string(forKey: self.key)
    }
    
    func setItem(key: String, value: String) {
        UserDefaults.standard.set(value, forKey: self.key)
    }
    
    func removeItem(key: String) {
        UserDefaults.standard.removeObject(forKey: self.key)
    }
}
