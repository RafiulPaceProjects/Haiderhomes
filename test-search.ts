import { searchProperty } from "./src/services/property-service.ts";

async function runSimulation() {
  const address = "742 Evergreen Terrace, Springfield, IL 62704";
  console.log("Simulating search for:", address);
  
  try {
    const result = await searchProperty(address);
    console.log("--- Normalization Success ---");
    console.log("Address:", result.profile.address.formattedAddress);
    console.log("Warnings:", result.warnings);
    console.log("Missing Questions:", result.missingQuestions);
    console.log("Prefill Rows:", result.prefillRows.length);
    console.log("Summary Text Preview:", result.summaryText.substring(0, 50) + "...");
  } catch (err) {
    console.error("Simulation failed:", err);
  }
}

runSimulation();
