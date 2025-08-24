import { useState } from "react";

interface EnergySliderProps {
  value: number;
  onChange: (value: number) => void;
}

const energyLabels = ["Couch Potato", "Calm", "Balanced", "Active", "Zoomies 24/7"];

export const EnergySlider = ({ value, onChange }: EnergySliderProps) => {
  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-foreground mb-2">
        Energy Level <span className="text-primary">*</span>
      </label>
      <div className="mb-2">
        <input 
          type="range" 
          min="1" 
          max="5" 
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Couch Potato</span>
        <span>Balanced</span>
        <span>Zoomies 24/7</span>
      </div>
      <div className="text-center mt-2">
        <span className="text-sm font-medium text-primary">
          Current: {energyLabels[value - 1]}
        </span>
      </div>
    </div>
  );
};