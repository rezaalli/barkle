import { CreditCard, Smartphone } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

type PaymentMethod = "credit-card" | "apple-pay" | "google-pay";

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod | null;
  onMethodChange: (method: PaymentMethod) => void;
}

export const PaymentMethodSelector = ({ selectedMethod, onMethodChange }: PaymentMethodSelectorProps) => {
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
    zip: ""
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const paymentOptions = [
    { id: "credit-card", label: "Credit or Debit Card", icon: CreditCard },
    { id: "apple-pay", label: "Apple Pay", icon: Smartphone },
    { id: "google-pay", label: "Google Pay", icon: Smartphone },
  ];

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, '');
    if (v.length > 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {paymentOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedMethod === option.id;
          
          return (
            <label 
              key={option.id}
              className={`block w-full border rounded-lg p-4 cursor-pointer transition-colors ${
                isSelected ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent'
              }`}
            >
              <input 
                type="radio" 
                name="payment-method" 
                value={option.id}
                className="sr-only"
                checked={isSelected}
                onChange={() => onMethodChange(option.id as PaymentMethod)}
              />
              <div className="flex items-center">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                  isSelected ? 'border-primary' : 'border-muted-foreground'
                }`}>
                  {isSelected && <div className="w-3 h-3 rounded-full bg-primary" />}
                </div>
                <div className="flex items-center">
                  <Icon className="w-5 h-5 text-foreground mr-3" />
                  <span className="font-medium">{option.label}</span>
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {selectedMethod === "credit-card" && (
        <div className="space-y-4 mt-6">
          <div>
            <label htmlFor="card-number" className="block text-sm font-semibold text-foreground mb-1">
              Card Number <span className="text-primary">*</span>
            </label>
            <Input
              id="card-number"
              placeholder="1234 5678 9012 3456"
              value={cardDetails.number}
              onChange={(e) => {
                const formatted = formatCardNumber(e.target.value);
                setCardDetails(prev => ({ ...prev, number: formatted }));
              }}
              maxLength={19}
            />
          </div>
          
          <div className="flex space-x-3">
            <div className="w-1/2">
              <label htmlFor="expiry-date" className="block text-sm font-semibold text-foreground mb-1">
                Expiry Date <span className="text-primary">*</span>
              </label>
              <Input
                id="expiry-date"
                placeholder="MM/YY"
                value={cardDetails.expiry}
                onChange={(e) => {
                  const formatted = formatExpiry(e.target.value);
                  setCardDetails(prev => ({ ...prev, expiry: formatted }));
                }}
                maxLength={5}
              />
            </div>
            <div className="w-1/2">
              <label htmlFor="cvv" className="block text-sm font-semibold text-foreground mb-1">
                CVV <span className="text-primary">*</span>
              </label>
              <Input
                id="cvv"
                placeholder="123"
                value={cardDetails.cvv}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setCardDetails(prev => ({ ...prev, cvv: value }));
                }}
                maxLength={4}
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="cardholder-name" className="block text-sm font-semibold text-foreground mb-1">
              Cardholder Name <span className="text-primary">*</span>
            </label>
            <Input
              id="cardholder-name"
              placeholder="John Smith"
              value={cardDetails.name}
              onChange={(e) => setCardDetails(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div>
            <label htmlFor="zip-code" className="block text-sm font-semibold text-foreground mb-1">
              Billing ZIP/Postal Code <span className="text-primary">*</span>
            </label>
            <Input
              id="zip-code"
              placeholder="10001"
              value={cardDetails.zip}
              onChange={(e) => setCardDetails(prev => ({ ...prev, zip: e.target.value }))}
            />
          </div>
          
          <div className="flex items-start mt-4 space-x-2">
            <Checkbox 
              id="terms" 
              checked={agreedToTerms}
              onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
            />
            <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed">
              I understand Barkle will securely store my payment method. No charges will be made unless I purchase premium features.
            </label>
          </div>
        </div>
      )}
    </div>
  );
};