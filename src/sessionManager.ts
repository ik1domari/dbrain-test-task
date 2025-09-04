import { GameEngine } from "./gameEngine";

export interface Player {
  id: number;
  username: string;
  chatId: number;
}

export interface GameSession {
  code: string;
  player1: Player;
  player2?: Player;
  chatId: number;
  game: GameEngine | null;
  isStarted: boolean;
}

export class SessionManager {
  private games: Map<string, GameSession> = new Map();
  private playerGamesMap: Map<number, string> = new Map();

  private generateCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  public createGame(
    playerId: number,
    chatId: number,
    username?: string,
  ): string {
    const code = this.generateCode();
    const player: Player = {
      id: playerId,
      username: username || `Player ${playerId}`,
      chatId,
    };

    const gameSession: GameSession = {
      code,
      player1: player,
      chatId,
      game: null,
      isStarted: false,
    };

    this.games.set(code, gameSession);
    this.playerGamesMap.set(playerId, code);

    return code;
  }

  public getGame(gameCode: string) {
    return this.games.get(gameCode);
  }

  public joinGame(playerId: number, code: string, username?: string) {
    const game = this.games.get(code);

    if (!game) {
      throw new Error("Game with this code not found");
    }

    if (game.player2) {
      throw new Error("Game is already full");
    }

    if (this.playerGamesMap.has(playerId)) {
      throw new Error("You are already in a game");
    }

    game.player2 = {
      id: playerId,
      username: username || `Player ${playerId}`,
      chatId: game.chatId,
    };

    this.playerGamesMap.set(playerId, code);
  }

  public startGame(code: string) {
    const findGame = this.games.get(code);

    if (!findGame) {
      throw new Error("Game with this code not found");
    }

    if (!findGame.player2) {
      throw new Error("Game is not full");
    }
    if (findGame.isStarted) {
      throw new Error("Game is already started");
    }

    findGame.game = new GameEngine(findGame.player1, findGame.player2);
    findGame.isStarted = true;
  }
  public playCard(gameCode: string, playerId: number, cardIndex: number) {
    const gameSession = this.games.get(gameCode);
    if (!gameSession) {
      return false;
    }

    return gameSession.game?.playCard(playerId, cardIndex) || false;
  }
  public drawCard(gameCode: string, playerId: number) {
    const gameSession = this.games.get(gameCode);
    if (!gameSession) {
      return false;
    }
    return gameSession.game?.drawCard(playerId) || false;
  }
  public skipTurn(gameCode: string, playerId: number) {
    const gameSession = this.games.get(gameCode);
    if (!gameSession || !gameSession.game) {
      return false;
    }

    return gameSession.game.skipTurn(playerId);
  }
  public findGameByPlayerId(playerId: number) {
    const gameCode = this.playerGamesMap.get(playerId);
    if (!gameCode) return;
    return this.games.get(gameCode);
  }

  public getGameState(gameCode: string) {
    const gameSession = this.games.get(gameCode);

    if (!gameSession || !gameSession.game) return;

    const game = gameSession.game;
    const state = game.getPlayerState(game.getCurrentPlayerId());

    return {
      topCard: state.topCard,
      currentColor: state.currentColor,
      currentPlayerId: state.currentPlayerId,
      player1: {
        id: gameSession.player1.id,
        username: gameSession.player1.username,
        handLength: gameSession.game.players[0].hand.length,
      },
      player2: {
        id: gameSession.player2!.id,
        username: gameSession.player2!.username,
        handLength: gameSession.game.players[1].hand.length,
      },
      winner: state.winner,
    };
  }
  public endGame(gameCode: string) {
    const game = this.games.get(gameCode);
    if (game) {
      this.playerGamesMap.delete(game.player1.id);
      if (game.player2) {
        this.playerGamesMap.delete(game.player2.id);
      }

      this.games.delete(gameCode);
    }
  }
}
