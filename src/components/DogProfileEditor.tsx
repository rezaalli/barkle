import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PhotoUpload } from './PhotoUpload';
import { useDogs, useDogPhotos } from '@/hooks/useDogs';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';

interface DogProfileEditorProps {
  dogId?: string;
  onComplete?: () => void;
}

const commonTraits = [
  'Friendly', 'Energetic', 'Playful', 'Calm', 'Loyal', 'Protective',
  'Smart', 'Gentle', 'Social', 'Independent', 'Curious', 'Affectionate',
  'Patient', 'Adventurous', 'Obedient', 'Vocal', 'Quiet', 'Cuddly'
];

const breeds = [
  'Golden Retriever', 'Labrador Retriever', 'German Shepherd', 'Bulldog',
  'Poodle', 'Beagle', 'Rottweiler', 'Yorkshire Terrier', 'Dachshund',
  'Siberian Husky', 'Boxer', 'Border Collie', 'Boston Terrier', 'Chihuahua',
  'Shih Tzu', 'Pomeranian', 'Australian Shepherd', 'Cocker Spaniel',
  'French Bulldog', 'Maltese', 'Pit Bull', 'Jack Russell Terrier',
  'Mixed Breed', 'Other'
];

export const DogProfileEditor = ({ dogId, onComplete }: DogProfileEditorProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { dogs, createDog, updateDog, deleteDog } = useDogs();
  const { uploadPhoto } = useDogPhotos(dogId);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    breed: '',
    age: '',
    bio: '',
    energy_level: 'medium' as 'low' | 'medium' | 'high',
    size: 'medium' as 'small' | 'medium' | 'large',
    traits: [] as string[],
    favorite_treats: ''
  });

  const existingDog = dogId ? dogs.find(dog => dog.id === dogId) : null;

  // Load existing dog data
  useEffect(() => {
    if (existingDog) {
      setFormData({
        name: existingDog.name,
        breed: existingDog.breed,
        age: existingDog.age.toString(),
        bio: existingDog.bio || '',
        energy_level: existingDog.energy_level,
        size: existingDog.size,
        traits: existingDog.traits || [],
        favorite_treats: existingDog.favorite_treats || ''
      });
    }
  }, [existingDog]);

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTraitToggle = (trait: string) => {
    setFormData(prev => ({
      ...prev,
      traits: prev.traits.includes(trait)
        ? prev.traits.filter(t => t !== trait)
        : [...prev.traits, trait]
    }));
  };

  const handlePhotoUpload = async (file: File) => {
    if (!dogId) {
      toast.error('Please save the dog profile first before adding photos');
      return;
    }

    const { error } = await uploadPhoto(file, dogId, formData.name === '' ? true : false);
    if (error) {
      toast.error('Failed to upload photo: ' + error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('You must be logged in to save a dog profile');
      return;
    }

    if (!formData.name.trim() || !formData.breed || !formData.age) {
      toast.error('Please fill in all required fields');
      return;
    }

    const age = parseInt(formData.age);
    if (isNaN(age) || age < 1 || age > 30) {
      toast.error('Please enter a valid age between 1 and 30');
      return;
    }

    setLoading(true);

    try {
      const dogData = {
        name: formData.name.trim(),
        breed: formData.breed,
        age: age,
        bio: formData.bio.trim(),
        energy_level: formData.energy_level,
        size: formData.size,
        traits: formData.traits,
        favorite_treats: formData.favorite_treats.trim(),
        is_verified: false,
        is_active: true
      };

      if (dogId) {
        // Update existing dog
        const { error } = await updateDog(dogId, dogData);
        if (error) {
          toast.error('Failed to update dog profile: ' + error);
          return;
        }
        toast.success('Dog profile updated successfully!');
      } else {
        // Create new dog
        const { data, error } = await createDog(dogData);
        if (error) {
          toast.error('Failed to create dog profile: ' + error);
          return;
        }
        toast.success('Dog profile created successfully!');
      }

      onComplete?.();
      navigate('/');
    } catch (error) {
      console.error('Error saving dog profile:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!dogId || !window.confirm('Are you sure you want to delete this dog profile? This action cannot be undone.')) {
      return;
    }

    setLoading(true);
    const { error } = await deleteDog(dogId);
    
    if (error) {
      toast.error('Failed to delete dog profile: ' + error);
    } else {
      toast.success('Dog profile deleted successfully');
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/')}
              className="mr-3"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">
              {dogId ? 'Edit Dog Profile' : 'Add New Dog'}
            </h1>
          </div>
          
          {dogId && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={loading}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Tell us about your dog's basic details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Dog Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Buddy"
                  required
                />
              </div>

              <div>
                <Label htmlFor="breed">Breed *</Label>
                <Select value={formData.breed} onValueChange={(value) => handleInputChange('breed', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select breed" />
                  </SelectTrigger>
                  <SelectContent>
                    {breeds.map(breed => (
                      <SelectItem key={breed} value={breed}>{breed}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="age">Age (years) *</Label>
                <Input
                  id="age"
                  type="number"
                  min="1"
                  max="30"
                  value={formData.age}
                  onChange={(e) => handleInputChange('age', e.target.value)}
                  placeholder="e.g., 3"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="size">Size</Label>
                  <Select value={formData.size} onValueChange={(value: 'small' | 'medium' | 'large') => handleInputChange('size', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small (under 25 lbs)</SelectItem>
                      <SelectItem value="medium">Medium (25-60 lbs)</SelectItem>
                      <SelectItem value="large">Large (over 60 lbs)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="energy">Energy Level</Label>
                  <Select value={formData.energy_level} onValueChange={(value: 'low' | 'medium' | 'high') => handleInputChange('energy_level', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - Calm & Relaxed</SelectItem>
                      <SelectItem value="medium">Medium - Moderate Activity</SelectItem>
                      <SelectItem value="high">High - Very Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personality & Bio */}
          <Card>
            <CardHeader>
              <CardTitle>Personality</CardTitle>
              <CardDescription>
                Help other dog owners get to know your pup's personality
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Tell us about your dog's personality, favorite activities, and what makes them special..."
                  rows={3}
                />
              </div>

              <div>
                <Label>Traits (select all that apply)</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {commonTraits.map(trait => (
                    <Badge
                      key={trait}
                      variant={formData.traits.includes(trait) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => handleTraitToggle(trait)}
                    >
                      {trait}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="treats">Favorite Treats</Label>
                <Input
                  id="treats"
                  value={formData.favorite_treats}
                  onChange={(e) => handleInputChange('favorite_treats', e.target.value)}
                  placeholder="e.g., Peanut butter, Tennis balls, Belly rubs"
                />
              </div>
            </CardContent>
          </Card>

          {/* Photos */}
          {dogId && (
            <Card>
              <CardHeader>
                <CardTitle>Photos</CardTitle>
                <CardDescription>
                  Add photos to showcase your dog's personality
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PhotoUpload
                  onPhotoSelect={handlePhotoUpload}
                  maxPhotos={6}
                />
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {dogId ? 'Update Profile' : 'Create Profile'}
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};