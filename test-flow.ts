import { searchProperty } from "./src/services/property-service.ts";
import { normalizeProperty } from "./src/lib/normalize-property.ts";
import { getMockPropertyByAddress } from "./src/services/mock-property-service.ts";

async function runFlow() {
  console.log("Running manual flow trace...");
  const raw = await getMockPropertyByAddress("742 Evergreen Terrace");
  const profile = normalizeProperty(raw);
  
  console.log("Profile created for:", profile.address.formattedAddress);
  console.log("Questions found:", profile.missingQuestions.length);
  console.log("Warnings found:", profile.warnings.length);
}

runFlow();
