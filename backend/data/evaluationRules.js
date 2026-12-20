/**
 * Evaluation rules and depreciation percentages/costs for Phone and Laptop.
 */
export const EVALUATION_RULES = {
  'sell-old-phone': {
    categoryName: 'Phone',
    screening: [
      {
        id: 'turnsOn',
        question: 'Does your phone turn on and function normally?',
        hint: 'Phone should boot up and allow making/receiving calls.',
        noPenaltyPct: 0.55,
      },
      {
        id: 'touchWorks',
        question: 'Is the touchscreen working smoothly across the entire screen?',
        hint: 'No dead touch zones or ghost touches.',
        noPenaltyPct: 0.2,
      },
      {
        id: 'originalDisplay',
        question: 'Is the display original (never replaced with a duplicate screen)?',
        hint: 'Original factory-fitted display.',
        noPenaltyPct: 0.22,
      },
    ],
    warrantyTiers: [
      { id: '0_3_months', label: '0 - 3 Months Old (Under Warranty)', deductionPct: 0.0 },
      { id: '3_6_months', label: '3 - 6 Months Old (Under Warranty)', deductionPct: 0.08 },
      { id: '6_11_months', label: '6 - 11 Months Old (Under Warranty)', deductionPct: 0.15 },
      { id: 'out_of_warranty', label: 'Above 11 Months / Out of Warranty', deductionPct: 0.24 },
    ],
    physical: [
      {
        id: 'screenSpot',
        title: 'Screen Display Spots or Lines',
        options: [
          { id: 'none', label: 'No Spots / Lines', description: 'Crystal clear display', deductionPct: 0 },
          { id: 'minor', label: 'Minor Spot / Tint', description: 'Small dot or slight discoloration', deductionPct: 0.14 },
          { id: 'major', label: 'Major Spots / Green Lines', description: 'Visible lines or black patches', deductionPct: 0.3 },
        ],
      },
      {
        id: 'touchGlass',
        title: 'Front Glass & Scratches',
        options: [
          { id: 'flawless', label: 'Flawless Glass', description: 'No scratches or cracks', deductionPct: 0 },
          { id: 'scratches', label: 'Minor Scratches', description: 'Light usage marks only', deductionPct: 0.06 },
          { id: 'cracked', label: 'Cracked Front Glass', description: 'Visible crack on glass', deductionPct: 0.22 },
        ],
      },
      {
        id: 'bodyFrame',
        title: 'Back Panel & Side Frame',
        options: [
          { id: 'flawless', label: 'Like New Body', description: 'No dents or cracks', deductionPct: 0 },
          { id: 'minor', label: 'Minor Scuffs / Dents', description: 'Normal wear and tear', deductionPct: 0.05 },
          { id: 'broken', label: 'Broken Back / Bent Frame', description: 'Cracked back glass or bent chassis', deductionPct: 0.15 },
        ],
      },
    ],
    hardwareIssues: [
      { id: 'battery', label: 'Battery Health < 80% / Drains Fast', deductionFixed: 1500 },
      { id: 'frontCamera', label: 'Front Camera Blurry / Not Working', deductionFixed: 1200 },
      { id: 'backCamera', label: 'Back Camera Issue / Glass Broken', deductionFixed: 2200 },
      { id: 'speakerMic', label: 'Speaker or Mic Issue', deductionFixed: 900 },
      { id: 'chargingPort', label: 'Charging Port Loose / Not Charging', deductionFixed: 1000 },
      { id: 'biometric', label: 'Face ID / Fingerprint Not Working', deductionFixed: 2500 },
      { id: 'wifiNetwork', label: 'Wi-Fi / Bluetooth / SIM Network Issue', deductionFixed: 1600 },
      { id: 'buttons', label: 'Power / Volume Button Faulty', deductionFixed: 700 },
    ],
    accessories: [
      { id: 'charger', label: 'Original Charger & Cable', missingDeduction: 600 },
      { id: 'box', label: 'Original Box (Same IMEI)', missingDeduction: 400 },
      { id: 'bill', label: 'Valid Purchase Bill', missingDeduction: 500 },
    ],
  },

  'sell-old-laptop': {
    categoryName: 'Laptop',
    screening: [
      {
        id: 'turnsOn',
        question: 'Does the laptop power on and boot to the OS normally?',
        hint: 'Powers on without motherboard or BIOS lock issues.',
        noPenaltyPct: 0.6,
      },
      {
        id: 'displayClean',
        question: 'Is the laptop display free of flickering or dead pixels?',
        hint: 'Screen lights up evenly with clear visuals.',
        noPenaltyPct: 0.2,
      },
      {
        id: 'originalParts',
        question: 'Are the screen, keyboard, and motherboard original?',
        hint: 'No major third-party replacements.',
        noPenaltyPct: 0.15,
      },
    ],
    warrantyTiers: [
      { id: '0_3_months', label: '0 - 3 Months Old (Under Warranty)', deductionPct: 0.0 },
      { id: '3_6_months', label: '3 - 6 Months Old (Under Warranty)', deductionPct: 0.08 },
      { id: '6_11_months', label: '6 - 11 Months Old (Under Warranty)', deductionPct: 0.16 },
      { id: 'out_of_warranty', label: 'Above 11 Months / Out of Warranty', deductionPct: 0.25 },
    ],
    physical: [
      {
        id: 'screenHinge',
        title: 'Display & Hinge Condition',
        options: [
          { id: 'flawless', label: 'Flawless Screen & Hinges', description: 'Firm hinges, spotless display', deductionPct: 0 },
          { id: 'minor', label: 'Minor Marks / Loose Hinge', description: 'Light keyboard imprints or minor play', deductionPct: 0.08 },
          { id: 'broken', label: 'Cracked Screen / Broken Hinge', description: 'Visible crack or broken hinge mount', deductionPct: 0.28 },
        ],
      },
      {
        id: 'bodyPalmrest',
        title: 'Laptop Body & Palmrest',
        options: [
          { id: 'flawless', label: 'Clean Body', description: 'No dents or deep scratches', deductionPct: 0 },
          { id: 'minor', label: 'Minor Dents / Scratches', description: 'Normal daily wear', deductionPct: 0.06 },
          { id: 'heavy', label: 'Heavy Damage / Cracks', description: 'Chipped corners or cracked casing', deductionPct: 0.18 },
        ],
      },
    ],
    hardwareIssues: [
      { id: 'battery', label: 'Battery Backup < 1 Hr / Service Needed', deductionFixed: 2500 },
      { id: 'keyboard', label: 'Keyboard Keys Not Working', deductionFixed: 1800 },
      { id: 'trackpad', label: 'Trackpad Unresponsive / Glitchy', deductionFixed: 1500 },
      { id: 'ports', label: 'USB / HDMI / Type-C Port Faulty', deductionFixed: 1200 },
      { id: 'audioCam', label: 'Webcam / Mic / Speaker Issue', deductionFixed: 1000 },
      { id: 'wifi', label: 'Wi-Fi / Bluetooth Card Issue', deductionFixed: 1100 },
    ],
    accessories: [
      { id: 'adapter', label: 'Original Power Adapter', missingDeduction: 1200 },
      { id: 'box', label: 'Original Box', missingDeduction: 400 },
      { id: 'bill', label: 'Valid Purchase Bill', missingDeduction: 600 },
    ],
  },
};
