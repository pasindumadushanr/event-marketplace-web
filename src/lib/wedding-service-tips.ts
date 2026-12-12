const tips: Record<string, string[]> = {
  "beauty-makeup": [
    "Is a bridal trial included, and can I see how the look photographs in daylight?",
    "What time will you start if the bride and attendants must be ready before the ceremony?",
    "Are hair accessories, saree draping, travel and a second look priced separately?",
  ],
  "bridal-wear": [
    "How many fittings and alterations does the quoted price include?",
    "Can I try the full outfit with my shoes and jewellery before collection?",
    "For rentals, when must I return the outfit and how is the deposit refunded?",
  ],
  "catering-cakes": [
    "Can we arrange a tasting and confirm the portions or cake weight for our guest count?",
    "How do you handle food allergies and separate vegetarian dishes?",
    "Who handles delivery, setup and serving, and what does the venue need to provide?",
  ],
  "event-planners": [
    "Does the package cover planning from the start or only coordination on the day?",
    "Will we see supplier quotes, commissions and cancellation terms before we commit?",
    "Who will be at the venue and who can approve extra expenses?",
  ],
  "mc014-wedding-planning-and-coordination": [
    "When will we receive a running order covering the ceremony, photos and reception?",
    "Who confirms supplier arrival times and checks setup before the guests arrive?",
    "What is the backup plan if rain or a late arrival changes the schedule?",
  ],
  "mc014-wedding-assistants-and-personal-support": [
    "Will one assistant stay with the couple throughout the day?",
    "Can you help with outfit changes, family photos and getting between venues?",
    "When does your shift end and what happens if the reception runs late?",
  ],
  photographers: [
    "Can we see a full gallery from a wedding with similar lighting?",
    "How many hours and photographers are included, and how is overtime charged?",
    "When will we receive the edited gallery and what printing rights are included?",
  ],
  "hotels-venues": [
    "How many guests fit with the poruwa, buffet and dance floor in place?",
    "Is the indoor rain backup reserved for our event?",
    "What are the minimum guest count and charges for outside suppliers?",
  ],
};

export function questionsFor(slug: string) {
  return Object.hasOwn(tips, slug) ? tips[slug] : [];
}
