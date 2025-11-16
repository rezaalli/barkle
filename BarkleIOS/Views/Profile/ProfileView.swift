import SwiftUI

struct ProfileView: View {
    @EnvironmentObject var authViewModel: AuthViewModel
    @State private var showSettings = false
    @State private var showDogEditor = false
    
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 24) {
                    // User Profile Header
                    if let user = authViewModel.user {
                        UserProfileHeader(user: user)
                    }
                    
                    // Dogs Section
                    VStack(alignment: .leading, spacing: 16) {
                        HStack {
                            Text("My Dogs")
                                .font(.title2)
                                .fontWeight(.bold)
                            
                            Spacer()
                            
                            Button {
                                showDogEditor = true
                            } label: {
                                Label("Add Dog", systemImage: "plus.circle.fill")
                                    .font(.subheadline)
                                    .foregroundColor(.orange)
                            }
                        }
                        
                        // Mock dogs for now
                        ForEach(Dog.mockList.prefix(2)) { dog in
                            DogProfileCard(dog: dog)
                        }
                    }
                    .padding(.horizontal)
                    
                    // Account Section
                    VStack(spacing: 0) {
                        SettingsRow(icon: "crown.fill", title: "Upgrade to Premium", color: .orange) {
                            // Show premium
                        }
                        
                        Divider().padding(.leading, 56)
                        
                        SettingsRow(icon: "checkmark.shield.fill", title: "Verification", color: .blue) {
                            // Show verification
                        }
                        
                        Divider().padding(.leading, 56)
                        
                        SettingsRow(icon: "gearshape.fill", title: "Settings", color: .gray) {
                            showSettings = true
                        }
                        
                        Divider().padding(.leading, 56)
                        
                        SettingsRow(icon: "questionmark.circle.fill", title: "Help & Support", color: .gray) {
                            // Show help
                        }
                    }
                    .background(Color(.systemBackground))
                    .cornerRadius(12)
                    .padding(.horizontal)
                    
                    // Sign Out
                    Button {
                        Task {
                            await authViewModel.signOut()
                        }
                    } label: {
                        Text("Sign Out")
                            .font(.headline)
                            .foregroundColor(.red)
                            .frame(maxWidth: .infinity)
                            .frame(height: 50)
                            .background(Color(.systemGray6))
                            .cornerRadius(12)
                    }
                    .padding(.horizontal)
                    
                    // Version
                    Text("Barkle v1.0.0")
                        .font(.caption)
                        .foregroundColor(.secondary)
                        .padding(.bottom)
                }
                .padding(.vertical)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Profile")
            .sheet(isPresented: $showSettings) {
                SettingsView()
            }
            .sheet(isPresented: $showDogEditor) {
                DogEditorView()
            }
        }
    }
}

struct UserProfileHeader: View {
    let user: User
    
    var body: some View {
        VStack(spacing: 12) {
            // Profile Photo
            if let photoUrl = user.profilePhotoUrl {
                AsyncImage(url: URL(string: photoUrl)) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
                    default:
                        defaultAvatar
                    }
                }
                .frame(width: 100, height: 100)
                .clipShape(Circle())
            } else {
                defaultAvatar
            }
            
            // Name
            if let fullName = user.fullName {
                Text(fullName)
                    .font(.title2)
                    .fontWeight(.bold)
            }
            
            Text(user.email)
                .font(.subheadline)
                .foregroundColor(.secondary)
            
            // Verification Badge
            if user.isVerified {
                HStack {
                    Image(systemName: "checkmark.seal.fill")
                        .foregroundColor(.blue)
                    Text("Verified Owner")
                        .font(.caption)
                        .fontWeight(.semibold)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(Color.blue.opacity(0.1))
                .cornerRadius(16)
            }
            
            // Premium Badge
            if user.isPremium {
                HStack {
                    Image(systemName: "crown.fill")
                        .foregroundColor(.orange)
                    Text("Premium Member")
                        .font(.caption)
                        .fontWeight(.semibold)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(Color.orange.opacity(0.1))
                .cornerRadius(16)
            }
        }
        .padding()
        .frame(maxWidth: .infinity)
        .background(Color(.systemBackground))
    }
    
    private var defaultAvatar: some View {
        ZStack {
            Circle()
                .fill(Color.orange.opacity(0.2))
            
            Image(systemName: "person.fill")
                .font(.system(size: 50))
                .foregroundColor(.orange)
        }
        .frame(width: 100, height: 100)
    }
}

struct DogProfileCard: View {
    let dog: Dog
    
    var body: some View {
        HStack(spacing: 16) {
            AsyncImage(url: URL(string: dog.primaryPhoto)) { phase in
                switch phase {
                case .success(let image):
                    image
                        .resizable()
                        .aspectRatio(contentMode: .fill)
                default:
                    Color.gray.opacity(0.3)
                }
            }
            .frame(width: 80, height: 80)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text(dog.name)
                        .font(.headline)
                    
                    if dog.isVerified {
                        Image(systemName: "checkmark.seal.fill")
                            .font(.caption)
                            .foregroundColor(.blue)
                    }
                }
                
                Text("\(dog.breed) • \(dog.displayAge)")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                
                HStack(spacing: 8) {
                    Label(dog.size.rawValue.capitalized, systemImage: "pawprint.fill")
                    Label(dog.energyLevel.rawValue.capitalized, systemImage: "bolt.fill")
                }
                .font(.caption)
                .foregroundColor(.secondary)
            }
            
            Spacer()
            
            Button {
                // Edit dog
            } label: {
                Image(systemName: "pencil")
                    .foregroundColor(.orange)
            }
        }
        .padding()
        .background(Color(.systemBackground))
        .cornerRadius(16)
        .shadow(color: .black.opacity(0.05), radius: 8, x: 0, y: 2)
    }
}

struct SettingsRow: View {
    let icon: String
    let title: String
    let color: Color
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            HStack(spacing: 16) {
                Image(systemName: icon)
                    .foregroundColor(color)
                    .frame(width: 24)
                
                Text(title)
                    .font(.body)
                    .foregroundColor(.primary)
                
                Spacer()
                
                Image(systemName: "chevron.right")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            .padding()
        }
    }
}

struct SettingsView: View {
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        NavigationStack {
            Form {
                Section("Notifications") {
                    Toggle("Push Notifications", isOn: .constant(true))
                    Toggle("Match Alerts", isOn: .constant(true))
                    Toggle("Message Notifications", isOn: .constant(true))
                }
                
                Section("Discovery Preferences") {
                    Stepper("Max Distance: \(25) miles", value: .constant(25), in: 1...100)
                    Toggle("Show Online Status", isOn: .constant(true))
                }
                
                Section("Privacy") {
                    NavigationLink("Privacy Policy") {
                        Text("Privacy Policy")
                    }
                    NavigationLink("Terms of Service") {
                        Text("Terms of Service")
                    }
                }
                
                Section("Account") {
                    Button("Delete Account", role: .destructive) {
                        // Delete account
                    }
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") {
                        dismiss()
                    }
                }
            }
        }
    }
}

struct DogEditorView: View {
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        NavigationStack {
            Form {
                Section("Basic Info") {
                    TextField("Name", text: .constant(""))
                    TextField("Breed", text: .constant(""))
                    Stepper("Age: \(3) years", value: .constant(3), in: 0...20)
                }
                
                Section("Details") {
                    Picker("Size", selection: .constant(Dog.DogSize.medium)) {
                        ForEach(Dog.DogSize.allCases, id: \.self) { size in
                            Text(size.displayName).tag(size)
                        }
                    }
                    
                    Picker("Energy Level", selection: .constant(Dog.EnergyLevel.medium)) {
                        ForEach(Dog.EnergyLevel.allCases, id: \.self) { level in
                            Text(level.displayName).tag(level)
                        }
                    }
                }
                
                Section("About") {
                    TextEditor(text: .constant(""))
                        .frame(height: 100)
                }
            }
            .navigationTitle("Add Dog")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") {
                        dismiss()
                    }
                }
                
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        // Save dog
                        dismiss()
                    }
                }
            }
        }
    }
}

#Preview {
    ProfileView()
        .environmentObject(AuthViewModel())
}
