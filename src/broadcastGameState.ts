import { Telegraf } from "telegraf";
import { GameSession } from "./sessionManager";
import { formatGameState, GameState } from "./formatGameState";

export async function broadcastGameState(
  bot: Telegraf,
  game: GameSession,
  gameState: GameState,
) {
  const message = formatGameState(gameState);
  await bot.telegram.sendMessage(game.chatId, message);
}
