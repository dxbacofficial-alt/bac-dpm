export const SUITS = ["spades", "hearts", "diamonds", "clubs"] as const;
export type Suit = (typeof SUITS)[number];

export const RANKS = [
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
  "A",
  "2",
] as const;
export type Rank = (typeof RANKS)[number];

export type CardId = `${Suit}-${Rank}`;

export interface CardDef {
  id: CardId;
  suit: Suit;
  rank: Rank;
  order: number;
}

export const SUIT_META: Record<
  Suit,
  { label: string; symbol: string; tone: "red" | "black" }
> = {
  spades: { label: "Bích", symbol: "♠", tone: "black" },
  hearts: { label: "Cơ", symbol: "♥", tone: "red" },
  diamonds: { label: "Rô", symbol: "♦", tone: "red" },
  clubs: { label: "Tép", symbol: "♣", tone: "black" },
};

export const DECK: CardDef[] = SUITS.flatMap((suit) =>
  RANKS.map((rank, order) => ({
    id: `${suit}-${rank}` as CardId,
    suit,
    rank,
    order,
  })),
);

const CARD_IDS = new Set<string>(DECK.map((card) => card.id));

export function isCardId(value: string): value is CardId {
  return CARD_IDS.has(value);
}

export function cardsOfSuit(suit: Suit): CardDef[] {
  return DECK.filter((card) => card.suit === suit);
}

export function parseCardId(id: CardId): CardDef {
  const [suit, rank] = id.split("-") as [Suit, Rank];
  return {
    id,
    suit,
    rank,
    order: RANKS.indexOf(rank),
  };
}
