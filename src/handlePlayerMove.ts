import { Context } from "telegraf";
import { SessionManager } from "./sessionManager";

export async function handlePlayerMove(
  ctx: Context,
  userId: number | undefined,
  sessionManager: SessionManager,
  move:
    | { type: "play"; cardIndex: number }
    | { type: "skip" }
    | { type: "draw" },
) {
  if (!userId) return;

  try {
    const game = sessionManager.findGameByPlayerId(userId);
    if (!game || !game.isStarted) {
      await ctx.reply(`You are not in a game`);
      return;
    }

    const gameState = sessionManager.getGameState(game.code);

    if (!gameState) {
      await ctx.reply(`Game not found`);
      return;
    }

    if (gameState.currentPlayerId !== userId) {
      await ctx.reply(`It's not your turn`);
      return;
    }

    let result;
    if (move.type === "play") {
      result = sessionManager.playCard(game.code, userId, move.cardIndex);
    } else if (move.type === "draw") {
      result = sessionManager.drawCard(game.code, userId);
    } else if (move.type === "skip") {
      result = sessionManager.skipTurn(game.code, userId);
    }

    if (!result) {
      await ctx.reply(`Wrong turn`);
      return;
    }

    await ctx.reply("");

    const updatedState = sessionManager.getGameState(game.code);
  } catch (err) {}
}
