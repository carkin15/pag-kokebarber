import { PhoneInput as IntlPhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

interface PhoneInputProps {
  value: string;
  onChange: (phone: string) => void;
}

export function PhoneInput({ value, onChange }: PhoneInputProps) {
  return (
    <div className="grid gap-1.5 content-start koke-phone">
      <style>{`
        .koke-phone .react-international-phone-input-container {
          width: 100%;
          display: flex;
          align-items: center;
          border-radius: 11px;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: #0a0a0a;
          min-height: 44px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .koke-phone .react-international-phone-input-container:focus-within {
          border-color: #d4af37;
          box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.15);
        }
        .koke-phone .react-international-phone-country-selector-button {
          height: 44px;
          background: transparent;
          border: 0;
          border-right: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 11px 0 0 11px;
          padding: 0 10px;
        }
        .koke-phone .react-international-phone-country-selector-button:hover {
          background: rgba(255, 255, 255, 0.06);
        }
        .koke-phone .react-international-phone-country-selector-button__dropdown-arrow {
          border-top-color: #d4af37;
        }
        .form-grid .koke-phone .react-international-phone-input {
          width: 100%;
          flex: 1 1 0%;
          min-width: 0;
          min-height: 44px;
          border: 0;
          border-radius: 0 11px 11px 0;
          background: transparent;
          color: #f5f5f5;
          font-size: 13px;
          padding: 0 12px;
          box-shadow: none;
        }
        .koke-phone .react-international-phone-country-selector-dropdown {
          background: #141414;
          color: #f5f5f5;
          border: 1px solid rgba(212, 175, 55, 0.4);
          border-radius: 12px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
          z-index: 60;
        }
        .koke-phone .react-international-phone-country-selector-dropdown__list-item:hover,
        .koke-phone .react-international-phone-country-selector-dropdown__list-item--focused,
        .koke-phone .react-international-phone-country-selector-dropdown__list-item--selected {
          background: rgba(185, 28, 28, 0.28);
          color: #ffffff;
        }
        .koke-phone .react-international-phone-country-selector-dropdown__list-item-dial-code {
          color: #d4af37;
          font-weight: 700;
        }
      `}</style>

      <span className="text-[11px] uppercase tracking-wider font-bold text-[#c9b38c]">
        WhatsApp o teléfono
      </span>

      <IntlPhoneInput
        defaultCountry="cl"
        value={value}
        onChange={onChange}
        forceDialCode
        inputProps={{
          required: true,
          "aria-label": "WhatsApp o teléfono",
          placeholder: "9 1234 5678",
        }}
      />
    </div>
  );
}
