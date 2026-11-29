window.VaultCases = [
  {
    title: "First Payday",
    district: "Copper Heights",
    topic: "Emergency savings",
    objective: "Make your café pay last until Friday.",
    chips: [
      { label: "Payday", text: "Your café shift brings in €100. That’s all you have until Friday." },
      { label: "Weekly essentials", text: "Keep €60 for groceries and bus fares until Friday." },
      { label: "Flat tyre", text: "Your bike needs a €15 repair today. A friend offers you a spare gig ticket." }
    ],
    boss: {
      name: "Till Troll",
      prompt: "After the repair and essentials, you want €10 left for surprises. What’s the most you can pay for the gig ticket?",
      choices: [
        { text: "€25 for the ticket", feedback: "€25 would use everything left after the repair and essentials. Keep €10 in reserve.", correct: false },
        { text: "€15 for the ticket", feedback: "After €60 for essentials and €15 for the tyre, you have €25. The €15 ticket leaves €10.", correct: true },
        { text: "€30 for the ticket", feedback: "€30 leaves your €10 reserve only if you skip the €15 repair.", correct: false }
      ]
    },
    takeaway: "Set aside essentials and a buffer before spending what’s left."
  },
  {
    title: "Phantom Offer",
    district: "Harbour Docks",
    topic: "Job scams",
    objective: "Check a paid festival internship before money changes hands.",
    chips: [
      { label: "The offer", text: "A recruiter messages you about a paid internship at Lantern Fest. The poster carries the festival logo." },
      { label: "Staff pass", text: "The recruiter wants €25 for your staff pass by 6 pm to hold the place." },
      { label: "Campus listing", text: "Your student union lists the festival organiser’s office number in its events directory." }
    ],
    boss: {
      name: "Badge Bandit",
      prompt: "The recruiter sends a photo of their staff badge. Which check would give you independent evidence?",
      choices: [
        { text: "Ring the number printed on the badge.", feedback: "The recruiter supplied that number. They could answer the call themselves.", correct: false },
        { text: "Ask the recruiter for a signed offer letter.", feedback: "The same sender can copy the festival logo and a signature onto a letter.", correct: false },
        { text: "Call the organiser using the student union directory.", feedback: "The organiser can confirm the role through a contact you found independently. Keep the €25.", correct: true }
      ]
    },
    takeaway: "Verify job offers through an independent contact before sharing money or personal details."
  },
  {
    title: "Split Decision",
    district: "Neon Market",
    topic: "Payment plans",
    objective: "Work out what a headphone deal costs today and in total.",
    chips: [
      { label: "Shelf price", text: "The headphones cost €96 if you buy them outright." },
      { label: "Checkout offer", text: "The split plan takes four monthly payments of €25. The first is due today." },
      { label: "Fine print", text: "A €4 setup fee is also due today. You have €27 left after essentials." }
    ],
    boss: {
      name: "Fee Phantom",
      prompt: "Compared with the €96 shelf price, what does the split plan cost you?",
      choices: [
        { text: "€8 extra overall. I’m €2 short today.", feedback: "Four €25 payments and a €4 fee add up to €104. Today’s €29 charge exceeds your €27.", correct: true },
        { text: "€4 extra overall. I have €2 spare today.", feedback: "Four payments add up to €100. The setup fee adds €4 to the total and to today’s charge.", correct: false },
        { text: "€8 extra overall. I have €2 spare today.", feedback: "€104 is right. The €4 setup fee is due alongside today’s €25 payment.", correct: false }
      ]
    },
    takeaway: "Add every payment and fee, then check the amount due on each date."
  },
  {
    title: "Echo Vault",
    district: "Relay Tower",
    topic: "AI impersonation",
    objective: "Check who is behind an urgent voice message.",
    chips: [
      { label: "Voice message", text: "A new account sends a voice note. It sounds like your cousin Lina asking for €90 for the last train." },
      { label: "Detector result", text: "An AI detector rates the recording “94% human.” The speaker even uses your nickname." },
      { label: "Saved contacts", text: "Your phone has Lina’s usual number and her dad’s number, both saved long before tonight." }
    ],
    boss: {
      name: "Echo Twin",
      prompt: "Lina’s usual number goes to voicemail. The new account sends a payment link. What’s your next move?",
      choices: [
        { text: "Use the detector score and send the fare.", feedback: "The score estimates how the audio was made. It cannot identify who sent the request.", correct: false },
        { text: "Call her dad on his saved number to check with Lina.", feedback: "A trusted contact can reach Lina independently. Keep the payment on hold while you check.", correct: true },
        { text: "Ask the new account for a video as proof.", feedback: "A face and voice can both be imitated. The same account still controls your evidence.", correct: false }
      ]
    },
    takeaway: "Verify urgent money requests through someone you can reach independently."
  }
]
