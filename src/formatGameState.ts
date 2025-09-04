import { Card, CardColor } from "./gameEngine";

export interface PlayerState {
  id: number;
  username: string;
  handLength: number;
}

export interface GameState {
  topCard: Card;
  currentColor: CardColor;
  currentPlayerId: number;
  player1: PlayerState;
  player2: PlayerState;
  winner: number | null;
}

export function formatGameState(state: GameState) {
  const currentPlayerUsername =
    state.currentPlayerId === state.player1.id
      ? state.player1.username
      : state.player2.username;

  return `
  Turn: ${currentPlayerUsername}
  Top card: ${state.topCard.value} of ${state.topCard.color}
  Current color: ${state.currentColor}
  Players has:
  @${state.player1.username}: ${state.player1.handLength} cards
  @${state.player2.username}: ${state.player2.handLength} cards
  `;
}
