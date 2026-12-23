// plans/2027-option-a/modules/02-ceremony.js
// Starter Ceremony sequence (static hold + PC inspection sweep).

export default {
  title: "02 Ceremony",
  steps: [
    {
      label: "Hold — Static Ceremonial Formation",
      cue: "Parade Sedia",
      duration: 4,
      actions: [],
    },
    {
      label: "PC Advances for Report",
      cue: "Report Parade",
      duration: 5,
      actions: [
        { unit: "PC", type: "march", from: "PC", to: { r: 12, c: 9, sr: 20, sc: 15 } },
      ],
    },
    {
      label: "PC Returns to Post",
      cue: "Stand at Ease",
      duration: 5,
      actions: [
        { unit: "PC", type: "march", from: { r: 12, c: 9, sr: 20, sc: 15 }, to: "PC" },
      ],
    },
  ],
};
