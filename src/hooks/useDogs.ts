import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Dog {
  id: string;
  owner_id: string;
  name: string;
  breed: string;
  age: number;
  bio?: string;
  energy_level: 'low' | 'medium' | 'high';
  size: 'small' | 'medium' | 'large';
  traits?: string[];
  favorite_treats?: string;
  is_verified: boolean;
  is_active: boolean;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
  photos?: DogPhoto[];
}

interface DogPhoto {
  id: string;
  dog_id: string;
  photo_url: string;
  is_primary: boolean;
  order_index: number;
  created_at: string;
}

export const useDogs = () => {
  const { user } = useAuth();
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setDogs([]);
      setLoading(false);
      return;
    }

    const fetchDogs = async () => {
      try {
        const { data, error } = await supabase
          .from('dogs')
          .select('*')
          .eq('owner_id', user.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setDogs(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dogs');
      } finally {
        setLoading(false);
      }
    };

    fetchDogs();
  }, [user]);

  const createDog = async (dogData: Omit<Dog, 'id' | 'owner_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('dogs')
        .insert([{ ...dogData, owner_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      setDogs(prev => [data, ...prev]);
      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create dog profile';
      return { data: null, error };
    }
  };

  const updateDog = async (dogId: string, updates: Partial<Dog>) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('dogs')
        .update(updates)
        .eq('id', dogId)
        .eq('owner_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setDogs(prev => prev.map(dog => dog.id === dogId ? { ...dog, ...data } : dog));
      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update dog profile';
      return { data: null, error };
    }
  };

  const deleteDog = async (dogId: string) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { error } = await supabase
        .from('dogs')
        .update({ is_active: false })
        .eq('id', dogId)
        .eq('owner_id', user.id);

      if (error) throw error;

      setDogs(prev => prev.filter(dog => dog.id !== dogId));
      return { error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete dog profile';
      return { error };
    }
  };

  return {
    dogs,
    loading,
    error,
    createDog,
    updateDog,
    deleteDog,
  };
};

export const useDogPhotos = (dogId?: string) => {
  const [photos, setPhotos] = useState<DogPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!dogId) {
      setPhotos([]);
      setLoading(false);
      return;
    }

    const fetchPhotos = async () => {
      try {
        const { data, error } = await supabase
          .from('dog_photos')
          .select('*')
          .eq('dog_id', dogId)
          .order('order_index');

        if (error) throw error;
        setPhotos(data || []);
      } catch (err) {
        console.error('Failed to fetch dog photos:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, [dogId]);

  const uploadPhoto = async (file: File, dogId: string, isPrimary: boolean = false) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${dogId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('dog-photos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('dog-photos')
        .getPublicUrl(filePath);

      const { data, error } = await supabase
        .from('dog_photos')
        .insert([{
          dog_id: dogId,
          photo_url: publicUrl,
          is_primary: isPrimary,
          order_index: photos.length,
        }])
        .select()
        .single();

      if (error) throw error;

      setPhotos(prev => [...prev, data]);
      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to upload photo';
      return { data: null, error };
    }
  };

  return {
    photos,
    loading,
    uploadPhoto,
  };
};