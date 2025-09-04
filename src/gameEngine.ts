import { Player } from "./sessionManager";

export type CardColor = "red" | "blue" | "green" | "yellow";
export type CardValue =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | "skip"
  | "reverse"
  | "drawTwo";

export interface Card {
  color: CardColor;
  value: CardValue;
}

export type TPlayer = {
  id: number;
  hand: Card[];
};

export class GameEngine {
  public players: TPlayer[] = [];
  private deck: Card[] = [];
  private discardPile: Card[] = [];
  private currentPlayerIndex: number = 0;
  private currentColor: CardColor = "red";
  private winner: number | null = null;

  constructor(player1: Player, player2: Player) {
    this.deck = this.createDeck();
    this.players = [
      {
        id: player1.id,
        hand: [],
      },
      {
        id: player2.id,
        hand: [],
      },
    ];
    this.shuffleDeck();
    this.dealCards();
    this.startGame();
  }

  private createDeck() {
    const deck: Card[] = [];
    const colors: CardColor[] = ["red", "blue", "green", "yellow"];
    const values: CardValue[] = [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      "skip",
      "reverse",
      "drawTwo",
    ];

    for (const color of colors) {
      deck.push({ color, value: 0 });

      for (const value of values.slice(1)) {
        deck.push({ color, value });
        deck.push({ color, value });
      }
    }
    return deck;
  }

  private shuffleDeck() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }

  private dealCards() {
    for (let i = 0; i < 7; i++) {
      for (const player of this.players) {
        const card = this.drawCardFromDeck();
        if (!card) {
          return;
        }
        player.hand.push(card);
      }
    }
  }

  private startGame() {
    const initialCard = this.drawCardFromDeck();
    if (!initialCard) {
      return;
    }
    this.discardPile.push(initialCard);
    this.currentColor = initialCard.color;
  }

  private drawCardFromDeck() {
    if (this.deck.length === 0) {
      if (this.discardPile.length <= 1) {
        return null;
      }

      const topCard = this.discardPile.pop()!;
      this.deck = [...this.discardPile];
      this.discardPile = [topCard];
      this.shuffleDeck();
    }
    return this.deck.pop() || null;
  }

  public drawCard(playerId: number) {
    if (this.winner !== null) {
      return {
        drawnCard: null,
        canPlay: false,
      };
    }

    if (this.getCurrentPlayerId() !== playerId) {
      return {
        drawnCard: null,
        canPlay: false,
      };
    }

    const drawnCard = this.drawCardFromDeck();

    if (!drawnCard) {
      return {
        drawnCard: null,
        canPlay: false,
      };
    }

    const player = this.players[this.currentPlayerIndex];
    player.hand.push(drawnCard);
    const canPlay = this.canPlayCard(drawnCard);

    return { drawnCard, canPlay };
  }

  public getTopCard(): Card {
    return this.discardPile[this.discardPile.length - 1];
  }

  public getCurrentPlayerId(): number {
    return this.players[this.currentPlayerIndex].id;
  }

  public canPlayCard(card: Card): boolean {
    const topCard = this.getTopCard();
    return card.color === topCard.color || card.value === topCard.value;
  }

  public playCard(playerId: number, cardIndex: number): boolean {
    if (this.winner) return false;

    const player = this.players[this.currentPlayerIndex];

    if (cardIndex < 0 || cardIndex >= player.hand.length) {
      return false;
    }

    const card = player.hand[cardIndex];

    if (!this.canPlayCard(card)) {
      return false;
    }

    player.hand.splice(cardIndex, 1);
    this.discardPile.push(card);
    this.currentColor = card.color;

    if (player.hand.length === 0) {
      this.winner = playerId;
      return true;
    }

    this.nextTurn();
    return true;
  }

  public skipTurn(playerId: number) {
    if (this.winner) return false;
    if (this.getCurrentPlayerId() !== playerId) return false;

    this.nextTurn();
    return true;
  }

  private nextTurn() {
    this.currentPlayerIndex =
      (this.currentPlayerIndex + 1) % this.players.length;
  }

  public getPlayerState(playerId: number) {
    const player = this.players.find((p) => p.id === playerId);
    const opponent = this.players.find((p) => p.id !== playerId);

    return {
      topCard: this.getTopCard(),
      currentColor: this.currentColor,
      currentPlayerId: this.getCurrentPlayerId(),
      yourHand: player ? [...player.hand] : [],
      opponentCardsCount: opponent ? opponent.hand.length : 0,
      winner: this.winner,
    };
  }
}
