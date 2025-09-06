import { useState } from "react";
import { X, ChevronRight, Bed, Zap, Star, Users, Trophy, Heart, Shield, TreePine, Mountain, Home, Syringe, Cpu, GraduationCap, Gamepad2, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterOptions) => void;
}

export interface FilterOptions {
  distance: number;
  breedSizes: string[];
  ageGroups: string[];
  energyLevels: string[];
  verifiedOnly: boolean;
  socializedDogs: boolean;
  selectedBreeds: string[];
  personalityTraits: string[];
  trainingLevel: string;
  favoriteActivities: string[];
  playStyles: string[];
  temperament: string[];
  isVaccinated: boolean;
  isSpayedNeutered: boolean;
  isMicrochipped: boolean;
  specialNeeds: string[];
}

const breedSizeOptions = ['Small (Under 25 lbs)', 'Medium (25-60 lbs)', 'Large (60+ lbs)', 'All Sizes'];
const ageOptions = ['Puppy (< 1 year)', 'Young (1-3 years)', 'Adult (4-8 years)', 'Senior (9+ years)'];
const energyLevelOptions = ['Low', 'Medium', 'High', 'Any'];
const popularBreeds = ['🐕 Golden Retriever', '🐕‍🦺 Labrador Retriever', '🐺 German Shepherd Dog', '🐕 Beagle', '🐩 Poodle (Standard, Miniature, Toy)', '🐕 Border Collie', '🐕 French Bulldog', '🐕 Bulldog', '🐕 Rottweiler', '🐕 Yorkshire Terrier', '🐕 Dachshund', '🐕 Siberian Husky', '🐕 Boxer', '🐕 Boston Terrier', '🐕 Chihuahua', '🐕 Shih Tzu', '🐕 Pomeranian', '🐕 Australian Shepherd', '🐕 Cocker Spaniel', '🐕 Maltese'];
const personalityTraits = ['🐕 Dog Social', '👶 Kid Friendly', '🏊‍♂️ Water Lover', '🥎 Fetch Expert', '🧸 Gentle Giant', '🎾 Ball Obsessed', '🏃‍♂️ Adventure Buddy', '🛋️ Couch Potato'];
const trainingLevels = ['Obedience Champion', 'Work in Progress', 'Puppy School Dropout'];
const activities = ['Park Adventures', 'Beach Days', 'Hiking Trails', 'Indoor Playtime'];
const playStyleOptions = ['🤝 Gentle Play', '💪 Rough & Tumble', '🏃 Chase Games', '🎯 Tug of War', '🎮 Solo Player', '👥 Group Play', '🎾 Ball Games', '🧩 Puzzle Player'];
const temperamentOptions = ['😌 Calm & Laid Back', '⚡ Energetic & Excitable', '😊 Shy & Reserved', '🌟 Confident & Outgoing', '🎪 Playful & Goofy', '🦁 Independent Spirit', '🦋 Social Butterfly', '🛡️ Protective & Loyal'];
const specialNeedsOptions = ['🦴 Senior Dogs Welcome', '🐕‍🦺 Rescue Dogs', '♿ Special Needs OK', '🏠 Indoor Dogs Only'];

export const FilterModal = ({ isOpen, onClose, onApplyFilters }: FilterModalProps) => {
  const [distance, setDistance] = useState([15]);
  const [selectedBreedSizes, setSelectedBreedSizes] = useState<string[]>(['Medium (25-60 lbs)']);
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>(['Puppy (< 1 year)']);
  const [selectedEnergyLevels, setSelectedEnergyLevels] = useState<string[]>(['High']);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [socializedDogs, setSocializedDogs] = useState(true);
  const [selectedBreeds, setSelectedBreeds] = useState<string[]>(['🐕 Golden Retriever', '🐕 Beagle']);
  const [selectedPersonalityTraits, setSelectedPersonalityTraits] = useState<string[]>(['🐕 Dog Social', '🏊‍♂️ Water Lover', '🎾 Ball Obsessed']);
  const [selectedTrainingLevel, setSelectedTrainingLevel] = useState('Work in Progress');
  const [selectedActivities, setSelectedActivities] = useState<string[]>(['Park Adventures', 'Indoor Playtime']);
  const [selectedPlayStyles, setSelectedPlayStyles] = useState<string[]>(['🤝 Gentle Play', '🎾 Ball Games']);
  const [selectedTemperament, setSelectedTemperament] = useState<string[]>(['🌟 Confident & Outgoing', '🎪 Playful & Goofy']);
  const [isVaccinated, setIsVaccinated] = useState(true);
  const [isSpayedNeutered, setIsSpayedNeutered] = useState(false);
  const [isMicrochipped, setIsMicrochipped] = useState(true);
  const [selectedSpecialNeeds, setSelectedSpecialNeeds] = useState<string[]>([]);

  const toggleSelection = (item: string, selectedItems: string[], setSelectedItems: (items: string[]) => void) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter(i => i !== item));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const handleApply = () => {
    onApplyFilters({
      distance: distance[0],
      breedSizes: selectedBreedSizes,
      ageGroups: selectedAgeGroups,
      energyLevels: selectedEnergyLevels,
      verifiedOnly,
      socializedDogs,
      selectedBreeds,
      personalityTraits: selectedPersonalityTraits,
      trainingLevel: selectedTrainingLevel,
      favoriteActivities: selectedActivities,
      playStyles: selectedPlayStyles,
      temperament: selectedTemperament,
      isVaccinated,
      isSpayedNeutered,
      isMicrochipped,
      specialNeeds: selectedSpecialNeeds
    });
    onClose();
  };

  const handleReset = () => {
    setDistance([15]);
    setSelectedBreedSizes([]);
    setSelectedAgeGroups([]);
    setSelectedEnergyLevels([]);
    setVerifiedOnly(false);
    setSocializedDogs(true);
    setSelectedBreeds([]);
    setSelectedPersonalityTraits([]);
    setSelectedTrainingLevel('');
    setSelectedActivities([]);
    setSelectedPlayStyles([]);
    setSelectedTemperament([]);
    setIsVaccinated(false);
    setIsSpayedNeutered(false);
    setIsMicrochipped(false);
    setSelectedSpecialNeeds([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50">
      <div className="absolute top-0 left-0 right-0 bottom-0 bg-background max-w-md mx-auto">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
            <h3 className="text-lg font-semibold">Narrow your search</h3>
            <div className="w-10" />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mx-4 mt-4">
                <TabsTrigger value="basic">Basic filters</TabsTrigger>
                <TabsTrigger value="advanced">Advanced filters</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="mt-0">
                <div className="px-4 py-6 space-y-8">
                  {/* Distance */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-foreground">Distance</h3>
                      <span className="text-primary font-semibold">{distance[0]} miles</span>
                    </div>
                    <div className="px-2">
                      <Slider
                        value={distance}
                        onValueChange={(value) => setDistance(value)}
                        max={50}
                        min={1}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>1 mi</span>
                      <span>25 mi</span>
                      <span>50 mi</span>
                    </div>
                  </div>

                  {/* Age Range */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Age</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {ageOptions.map((age) => (
                        <button
                          key={age}
                          onClick={() => toggleSelection(age, selectedAgeGroups, setSelectedAgeGroups)}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border-2 ${
                            selectedAgeGroups.includes(age)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          {age}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Size</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {breedSizeOptions.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSelection(size, selectedBreedSizes, setSelectedBreedSizes)}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border-2 ${
                            selectedBreedSizes.includes(size)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Energy Level */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Energy Level</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {energyLevelOptions.map((energy) => (
                        <button
                          key={energy}
                          onClick={() => toggleSelection(energy, selectedEnergyLevels, setSelectedEnergyLevels)}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border-2 ${
                            selectedEnergyLevels.includes(energy)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          <div className="flex items-center justify-center space-x-2">
                            {energy === 'Low' && <Bed className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            {energy === 'Medium' && <Users className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            {energy === 'High' && <Zap className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            {energy === 'Any' && <Star className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            <span>{energy}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Verified Only Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">Verified Dogs Only</h3>
                      <p className="text-sm text-muted-foreground">Show only dogs with verified owners</p>
                    </div>
                    <Switch
                      checked={verifiedOnly}
                      onCheckedChange={setVerifiedOnly}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="mt-0">
                <div className="px-4 py-6 space-y-8 pb-24">
                  {/* Popular Breeds */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Star className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-bold text-foreground">Popular Breeds</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {popularBreeds.map((breed) => (
                        <button
                          key={breed}
                          onClick={() => toggleSelection(breed, selectedBreeds, setSelectedBreeds)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all transform hover:scale-105 ${
                            selectedBreeds.includes(breed)
                              ? 'bg-gradient-to-r from-primary to-pink-500 text-primary-foreground shadow-md'
                              : 'border-2 border-border bg-background text-foreground hover:border-primary'
                          }`}
                        >
                          {breed}
                        </button>
                      ))}
                    </div>
                    <button className="text-primary text-sm font-semibold flex items-center space-x-1">
                      <span>See all breeds</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Personality Traits */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Heart className="w-5 h-5 text-secondary" />
                      <h3 className="text-lg font-bold text-foreground">Personality Traits</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {personalityTraits.map((trait) => (
                        <button
                          key={trait}
                          onClick={() => toggleSelection(trait, selectedPersonalityTraits, setSelectedPersonalityTraits)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all transform hover:scale-105 ${
                            selectedPersonalityTraits.includes(trait)
                              ? 'bg-gradient-to-r from-secondary to-cyan-400 text-primary-foreground shadow-md'
                              : 'border-2 border-border bg-background text-foreground hover:border-secondary'
                          }`}
                        >
                          {trait}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Training Level */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <GraduationCap className="w-5 h-5 text-green-500" />
                      <h3 className="text-lg font-bold text-foreground">Training Level</h3>
                    </div>
                    <div className="space-y-3">
                      {trainingLevels.map((level, index) => (
                        <button
                          key={level}
                          onClick={() => setSelectedTrainingLevel(level)}
                          className={`w-full py-4 px-4 rounded-2xl text-sm font-medium text-left transition-all hover:shadow-md border-2 ${
                            selectedTrainingLevel === level
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:border-green-400'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              selectedTrainingLevel === level 
                                ? 'bg-white bg-opacity-20' 
                                : index === 0 ? 'bg-green-100' : index === 1 ? 'bg-blue-100' : 'bg-orange-100'
                            }`}>
                              {index === 0 && <Trophy className={`w-5 h-5 ${selectedTrainingLevel === level ? 'text-white' : 'text-green-600'}`} />}
                              {index === 1 && <Users className={`w-5 h-5 ${selectedTrainingLevel === level ? 'text-white' : 'text-blue-600'}`} />}
                              {index === 2 && <Heart className={`w-5 h-5 ${selectedTrainingLevel === level ? 'text-white' : 'text-orange-600'}`} />}
                            </div>
                            <div>
                              <div className="font-semibold">{level}</div>
                              <div className={`text-xs ${selectedTrainingLevel === level ? 'opacity-90' : 'text-muted-foreground'}`}>
                                {index === 0 && 'Knows all the tricks!'}
                                {index === 1 && 'Learning every day'}
                                {index === 2 && 'But full of potential!'}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Favorite Activities */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Zap className="w-5 h-5 text-accent" />
                      <h3 className="text-lg font-bold text-foreground">Favorite Activities</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {activities.map((activity, index) => (
                        <button
                          key={activity}
                          onClick={() => toggleSelection(activity, selectedActivities, setSelectedActivities)}
                          className={`py-4 px-3 rounded-2xl text-sm font-semibold transition-all transform hover:scale-105 shadow-lg ${
                            selectedActivities.includes(activity)
                              ? 'bg-gradient-to-r from-accent to-yellow-400 text-foreground'
                              : 'border-2 border-border bg-background text-foreground hover:shadow-md'
                          }`}
                        >
                          <div className="text-2xl mb-2">
                            {index === 0 && <TreePine />}
                            {index === 1 && '🌊'}
                            {index === 2 && <Mountain />}
                            {index === 3 && <Home />}
                          </div>
                          {activity}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Play Styles */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Gamepad2 className="w-5 h-5 text-blue-500" />
                      <h3 className="text-lg font-bold text-foreground">Play Styles</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {playStyleOptions.map((style) => (
                        <button
                          key={style}
                          onClick={() => toggleSelection(style, selectedPlayStyles, setSelectedPlayStyles)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all transform hover:scale-105 ${
                            selectedPlayStyles.includes(style)
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md'
                              : 'border-2 border-border bg-background text-foreground hover:border-blue-400'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Temperament */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <BrainCircuit className="w-5 h-5 text-purple-500" />
                      <h3 className="text-lg font-bold text-foreground">Temperament</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {temperamentOptions.map((temperament) => (
                        <button
                          key={temperament}
                          onClick={() => toggleSelection(temperament, selectedTemperament, setSelectedTemperament)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all transform hover:scale-105 ${
                            selectedTemperament.includes(temperament)
                              ? 'bg-gradient-to-r from-purple-500 to-violet-500 text-white shadow-md'
                              : 'border-2 border-border bg-background text-foreground hover:border-purple-400'
                          }`}
                        >
                          {temperament}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Health & Safety */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Shield className="w-5 h-5 text-red-500" />
                      <h3 className="text-lg font-bold text-foreground">Health & Safety</h3>
                    </div>
                    <div className="bg-muted rounded-2xl p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <Syringe className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-foreground">Fully Vaccinated</div>
                            <div className="text-xs text-muted-foreground">Up-to-date shots</div>
                          </div>
                        </div>
                        <Switch
                          checked={isVaccinated}
                          onCheckedChange={setIsVaccinated}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Heart className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-foreground">Spayed/Neutered</div>
                            <div className="text-xs text-muted-foreground">Responsible ownership</div>
                          </div>
                        </div>
                        <Switch
                          checked={isSpayedNeutered}
                          onCheckedChange={setIsSpayedNeutered}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                            <Cpu className="w-4 h-4 text-purple-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-foreground">Microchipped</div>
                            <div className="text-xs text-muted-foreground">Extra safety measure</div>
                          </div>
                        </div>
                        <Switch
                          checked={isMicrochipped}
                          onCheckedChange={setIsMicrochipped}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Special Considerations */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Heart className="w-5 h-5 text-pink-500" />
                      <h3 className="text-lg font-bold text-foreground">Special Considerations</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {specialNeedsOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => toggleSelection(option, selectedSpecialNeeds, setSelectedSpecialNeeds)}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                            selectedSpecialNeeds.includes(option)
                              ? 'border-2 border-pink-400 bg-pink-400 text-white'
                              : 'border-2 border-border bg-background text-foreground hover:border-pink-400'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-border bg-background">
            <div className="flex space-x-3">
              <Button variant="outline" onClick={handleReset} className="flex-1">
                Clear All
              </Button>
              <Button onClick={handleApply} className="flex-1">
                Show Results
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};