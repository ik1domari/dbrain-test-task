import { Card } from "./gameEngine";

function formatCard(card: Card) {
  return `${card.value} of ${card.color}`;
}

export function getPlayerHandKeyboard(hand: Card[]) {
  const keyboard = [];

  hand.forEach((card, index) => {
    keyboard.push([
      { text: formatCard(card), callback_data: index.toString() },
    ]);
  });

  keyboard.push([{ text: "Take a card", callback_data: "draw_card" }]);

  return {
    reply_markup: { inline_keyboard: keyboard },
  };
}

export function getAfterDrawKeyboard(canPlay: boolean) {
  const keyboard = [];
  if (canPlay) {
    keyboard.push([{ text: "Play", callback_data: "play_card_-1" }]);
  }
  keyboard.push([{ text: "Skip turn", callback_data: "skip_turn" }]);
  return {
    reply_markup: { inline_keyboard: keyboard },
  };
}

export function getMainMenuKeyboard() {
  const keyboard = [
    [{ text: "New game", callback_data: "new_game" }],
    [{ text: "Game status", callback_data: "game_status" }],
    [{ text: "My hand", callback_data: "my_hand" }],
  ];

  return {
    reply_markup: { inline_keyboard: keyboard },
  };
}
