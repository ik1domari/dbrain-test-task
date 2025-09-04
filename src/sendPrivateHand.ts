import { Telegraf } from "telegraf";
import { Player } from "./sessionManager";
import { Card } from "./gameEngine";

export async function sendPrivateHand(
  bot: Telegraf,
  player: Player,
  hand?: Card[],
) {
  try {
    if (!hand) {
      await bot.telegram.sendMessage(player.chatId, "Your hand: []");
      return;
    }
    await bot.telegram.sendMessage(
      player.chatId,
      `Your hand: ${hand.map((card, index) => `${index + 1}, ${card.value} of ${card.color}`)}`,
    );
  } catch (err) {
    console.error(err);
  }
}
