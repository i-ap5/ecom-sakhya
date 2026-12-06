"use client";
import Field from "./Field";

export interface AddressValue {
  first_name: string;
  last_name: string;
  address_1: string;
  city: string;
  postal_code: string;
  province: string;
  phone: string;
}

export const EMPTY_ADDRESS: AddressValue = {
  first_name: "",
  last_name: "",
  address_1: "",
  city: "",
  postal_code: "",
  province: "",
  phone: "",
};

// Shared by checkout and the account address book. The autoComplete values let the
// browser fill a saved address in one tap, which matters most on a phone.
export default function AddressFields({
  value,
  onChange,
}: {
  value: AddressValue;
  onChange: (next: AddressValue) => void;
}) {
  const set = (key: keyof AddressValue) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" required autoComplete="given-name" value={value.first_name} onChange={set("first_name")} />
        <Field label="Last name" required autoComplete="family-name" value={value.last_name} onChange={set("last_name")} />
      </div>
      <Field
        label="Address"
        required
        autoComplete="address-line1"
        placeholder="House / flat number, street, area"
        value={value.address_1}
        onChange={set("address_1")}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field label="City" required autoComplete="address-level2" value={value.city} onChange={set("city")} />
        <Field
          label="PIN code"
          required
          autoComplete="postal-code"
          inputMode="numeric"
          value={value.postal_code}
          onChange={set("postal_code")}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="State" autoComplete="address-level1" value={value.province} onChange={set("province")} />
        <Field
          label="Phone"
          required
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          hint="For delivery updates"
          value={value.phone}
          onChange={set("phone")}
        />
      </div>
    </>
  );
}
