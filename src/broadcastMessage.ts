import { Telegraf } from "telegraf";
import { GameSession } from "./sessionManager";

export async function broadcastMessage(
  bot: Telegraf,
  game: GameSession,
  message: string,
) {
  await bot.telegram.sendMessage(game.chatId, message, { parse_mode: "HTML" });
}
