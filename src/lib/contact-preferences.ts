import { BEDROOM_OPTIONS, PRICE_RANGE_OPTIONS } from "./constants";

// Read the controls at submit time so restored/autofilled DOM values and React
// state cannot disagree about the optional preferences the visitor sees.
export function readContactPreferences(form: FormData) {
  const bedrooms = form.get("bedrooms");
  const priceRange = form.get("priceRange");
  const selectedBedrooms = BEDROOM_OPTIONS.find(option => option.value === bedrooms);
  const selectedPrice = PRICE_RANGE_OPTIONS.find(option => option.value === priceRange);
  const [budgetMin, budgetMax] = selectedPrice?.value.split("-").map(Number) ?? [];
  return {
    bedrooms: selectedBedrooms ? Number(selectedBedrooms.value) : undefined,
    budgetMin,
    budgetMax,
  };
}
