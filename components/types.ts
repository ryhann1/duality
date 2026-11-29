export type GameCard = {
  id: number;
  title: string;
  slug: string;
  coverImage: string | null;
  description: string;
  status: "COMING_SOON" | "AVAILABLE";
  categoryName: string;
  createdAt: string; // ISO
};

export type NotifItem = GameCard & { isNew: boolean };
