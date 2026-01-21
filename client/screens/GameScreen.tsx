import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Pressable, Dimensions, Platform, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  interpolate,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

const cardBackBlue = require("../../assets/images/cards/card-back-blue.png");
const cardBackRed = require("../../assets/images/cards/card-back-red.png");

type Choice = "rock" | "paper" | "scissors";
type GameState = "waiting" | "player1_selected" | "player2_selected" | "both_selected" | "revealed";

const CHOICES: Choice[] = ["rock", "paper", "scissors"];

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const IS_SMALL_SCREEN = SCREEN_HEIGHT < 700;

const getIcon = (choice: Choice): keyof typeof Feather.glyphMap => {
  switch (choice) {
    case "rock":
      return "circle";
    case "paper":
      return "file";
    case "scissors":
      return "scissors";
  }
};

const getChoiceLabel = (choice: Choice): string => {
  return choice.charAt(0).toUpperCase() + choice.slice(1);
};

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const determineWinner = (p1: Choice, p2: Choice): "player1" | "player2" | "draw" => {
  if (p1 === p2) return "draw";
  if (
    (p1 === "rock" && p2 === "scissors") ||
    (p1 === "paper" && p2 === "rock") ||
    (p1 === "scissors" && p2 === "paper")
  ) {
    return "player1";
  }
  return "player2";
};

interface GameCardProps {
  choice: Choice;
  isSelected: boolean;
  isRevealed: boolean;
  isDisabled: boolean;
  playerColor: string;
  cardBackImage: any;
  onSelect: () => void;
  testID?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function GameCard({
  choice,
  isSelected,
  isRevealed,
  isDisabled,
  playerColor,
  cardBackImage,
  onSelect,
  testID,
}: GameCardProps) {
  const scale = useSharedValue(1);
  const revealProgress = useSharedValue(0);

  useEffect(() => {
    if (isRevealed) {
      revealProgress.value = withSpring(1, {
        damping: 12,
        stiffness: 100,
      });
    } else {
      revealProgress.value = 0;
    }
  }, [isRevealed]);

  const handlePressIn = () => {
    if (!isDisabled) {
      scale.value = withSpring(1.08, { damping: 15, stiffness: 200 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handlePress = () => {
    if (!isDisabled) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onSelect();
    }
  };

  const cardStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: isDisabled && !isSelected ? 0.4 : 1,
    };
  });

  const frontOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(revealProgress.value, [0, 0.5, 1], [1, 0, 0]),
  }));

  const backOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(revealProgress.value, [0, 0.5, 1], [0, 0, 1]),
  }));

  const scaleAnimation = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(revealProgress.value, [0, 0.3, 0.6, 1], [1, 0.9, 1.1, 1]) },
    ],
  }));

  return (
    <AnimatedPressable
      testID={testID}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[
        styles.card,
        isSelected && { borderColor: playerColor, borderWidth: 4, shadowColor: playerColor, shadowOpacity: 0.4, shadowRadius: 8 },
        cardStyle,
      ]}
    >
      <Animated.View style={[styles.cardInner, scaleAnimation]}>
        <Animated.View style={[styles.cardFaceContainer, frontOpacity]}>
          <Image source={cardBackImage} style={styles.cardBackImage} resizeMode="cover" />
        </Animated.View>
        <Animated.View style={[styles.cardFaceContainer, styles.cardBackContainer, backOpacity]}>
          <View style={styles.cardBackContent}>
            <Feather name={getIcon(choice)} size={IS_SMALL_SCREEN ? 32 : 40} color="#FFFFFF" />
            <ThemedText style={styles.cardLabel}>{getChoiceLabel(choice)}</ThemedText>
          </View>
        </Animated.View>
      </Animated.View>
    </AnimatedPressable>
  );
}

interface PlayerZoneProps {
  player: 1 | 2;
  cards: Choice[];
  selectedIndex: number | null;
  isRevealed: boolean;
  isDisabled: boolean;
  score: number;
  isWinner: boolean;
  onSelectCard: (index: number) => void;
  inverted?: boolean;
}

function PlayerZone({
  player,
  cards,
  selectedIndex,
  isRevealed,
  isDisabled,
  score,
  isWinner,
  onSelectCard,
  inverted = false,
}: PlayerZoneProps) {
  const playerColor = player === 1 ? GameColors.player1 : GameColors.player2;
  const cardBackImage = player === 1 ? cardBackBlue : cardBackRed;
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    if (isWinner) {
      glowOpacity.value = withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(0.5, { duration: 200 }),
        withTiming(1, { duration: 200 }),
        withTiming(0.6, { duration: 300 })
      );
    } else {
      glowOpacity.value = 0;
    }
  }, [isWinner]);

  const glowStyle = useAnimatedStyle(() => ({
    borderWidth: 4,
    borderColor: GameColors.victoryGold,
    opacity: glowOpacity.value,
  }));

  return (
    <View
      style={[
        styles.playerZone,
        { transform: inverted ? [{ rotate: "180deg" }] : [] },
      ]}
    >
      {isWinner ? (
        <Animated.View style={[StyleSheet.absoluteFill, styles.winnerGlow, glowStyle]} />
      ) : null}
      <View style={styles.cardsContainer}>
        {cards.map((choice, index) => (
          <GameCard
            key={`${player}-${index}-${choice}`}
            testID={`card-player${player}-${index}`}
            choice={choice}
            isSelected={selectedIndex === index}
            isRevealed={isRevealed && selectedIndex === index}
            isDisabled={isDisabled || selectedIndex !== null}
            playerColor={playerColor}
            cardBackImage={cardBackImage}
            onSelect={() => onSelectCard(index)}
          />
        ))}
      </View>
      <View style={styles.playerFooter}>
        <ThemedText style={[styles.playerLabel, { color: playerColor }]}>
          Player {player}
        </ThemedText>
        <ThemedText style={[styles.playerScore, { color: playerColor }]}>
          {score}
        </ThemedText>
      </View>
      {selectedIndex !== null && !isRevealed ? (
        <View style={styles.waitingIndicator}>
          <Feather name="check-circle" size={20} color={playerColor} />
          <ThemedText style={[styles.waitingText, { color: playerColor }]}>
            Ready!
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const [gameState, setGameState] = useState<GameState>("waiting");
  const [player1Cards, setPlayer1Cards] = useState<Choice[]>(() => shuffleArray([...CHOICES]));
  const [player2Cards, setPlayer2Cards] = useState<Choice[]>(() => shuffleArray([...CHOICES]));
  const [player1Selection, setPlayer1Selection] = useState<number | null>(null);
  const [player2Selection, setPlayer2Selection] = useState<number | null>(null);
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [winner, setWinner] = useState<"player1" | "player2" | "draw" | null>(null);
  const [resultMessage, setResultMessage] = useState<string>("");

  const buttonScale = useSharedValue(1);

  const handlePlayer1Select = useCallback((index: number) => {
    if (player1Selection !== null) return;
    setPlayer1Selection(index);
    if (player2Selection !== null) {
      setGameState("both_selected");
    } else {
      setGameState("player1_selected");
    }
  }, [player1Selection, player2Selection]);

  const handlePlayer2Select = useCallback((index: number) => {
    if (player2Selection !== null) return;
    setPlayer2Selection(index);
    if (player1Selection !== null) {
      setGameState("both_selected");
    } else {
      setGameState("player2_selected");
    }
  }, [player1Selection, player2Selection]);

  useEffect(() => {
    if (gameState === "both_selected") {
      const timer = setTimeout(() => {
        const p1Choice = player1Cards[player1Selection!];
        const p2Choice = player2Cards[player2Selection!];
        const result = determineWinner(p1Choice, p2Choice);
        setWinner(result);

        if (result === "player1") {
          setPlayer1Score((s) => s + 1);
          setResultMessage("Player 1 Wins!");
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        } else if (result === "player2") {
          setPlayer2Score((s) => s + 1);
          setResultMessage("Player 2 Wins!");
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        } else {
          setResultMessage("Draw!");
          if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }
        }

        setGameState("revealed");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [gameState, player1Cards, player2Cards, player1Selection, player2Selection]);

  const handleNewRound = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setPlayer1Cards(shuffleArray([...CHOICES]));
    setPlayer2Cards(shuffleArray([...CHOICES]));
    setPlayer1Selection(null);
    setPlayer2Selection(null);
    setWinner(null);
    setResultMessage("");
    setGameState("waiting");
  };

  const handleReset = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    handleNewRound();
    setPlayer1Score(0);
    setPlayer2Score(0);
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleButtonPressIn = () => {
    buttonScale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handleButtonPressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <PlayerZone
        player={2}
        cards={player2Cards}
        selectedIndex={player2Selection}
        isRevealed={gameState === "revealed"}
        isDisabled={gameState === "revealed"}
        score={player2Score}
        isWinner={winner === "player2"}
        onSelectCard={handlePlayer2Select}
        inverted
      />

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <View style={styles.centerContent}>
          <View style={styles.scoreContainer}>
            <ThemedText style={[styles.scoreLarge, { color: GameColors.player1 }]}>
              {player1Score}
            </ThemedText>
            <ThemedText style={styles.scoreSeparator}>-</ThemedText>
            <ThemedText style={[styles.scoreLarge, { color: GameColors.player2 }]}>
              {player2Score}
            </ThemedText>
          </View>
          {gameState === "revealed" ? (
            <View style={styles.resultContainer}>
              <ThemedText
                style={[
                  styles.resultText,
                  {
                    color:
                      winner === "player1"
                        ? GameColors.player1
                        : winner === "player2"
                        ? GameColors.player2
                        : GameColors.draw,
                  },
                ]}
              >
                {resultMessage}
              </ThemedText>
              <View style={styles.buttonRow}>
                <AnimatedPressable
                  testID="button-new-round"
                  onPress={handleNewRound}
                  onPressIn={handleButtonPressIn}
                  onPressOut={handleButtonPressOut}
                  style={[styles.actionButton, styles.primaryButton, buttonAnimatedStyle]}
                >
                  <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                  <ThemedText style={styles.buttonText}>New Round</ThemedText>
                </AnimatedPressable>
                <Pressable
                  testID="button-reset"
                  onPress={handleReset}
                  style={styles.resetButton}
                >
                  <Feather name="rotate-ccw" size={14} color={GameColors.neutralDark} />
                  <ThemedText style={styles.resetButtonText}>Reset</ThemedText>
                </Pressable>
              </View>
            </View>
          ) : (
            <ThemedText style={styles.instructionText}>
              {gameState === "waiting"
                ? "Each player: tap a card!"
                : gameState === "player1_selected"
                ? "Player 2: make your pick!"
                : gameState === "player2_selected"
                ? "Player 1: make your pick!"
                : "Revealing..."}
            </ThemedText>
          )}
        </View>
        <View style={styles.dividerLine} />
      </View>

      <PlayerZone
        player={1}
        cards={player1Cards}
        selectedIndex={player1Selection}
        isRevealed={gameState === "revealed"}
        isDisabled={gameState === "revealed"}
        score={player1Score}
        isWinner={winner === "player1"}
        onSelectCard={handlePlayer1Select}
      />
    </View>
  );
}

const CARD_WIDTH = Math.min(80, (SCREEN_WIDTH - Spacing["2xl"] * 4) / 3);
const CARD_HEIGHT = CARD_WIDTH * 1.4;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.gameBackground,
  },
  playerZone: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    minHeight: 180,
  },
  winnerGlow: {
    borderRadius: BorderRadius.lg,
    margin: Spacing.sm,
  },
  playerFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  playerLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  playerScore: {
    fontSize: 24,
    fontWeight: "700",
  },
  cardsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BorderRadius.xs,
    backgroundColor: GameColors.cardBack,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  cardInner: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  cardFaceContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  cardBackContainer: {
    zIndex: 1,
  },
  cardBackImage: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.xs - 2,
  },
  cardBackContent: {
    width: "100%",
    height: "100%",
    backgroundColor: GameColors.cardFace,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.xs - 2,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  waitingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  waitingText: {
    fontSize: 14,
    fontWeight: "500",
  },
  divider: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
  },
  dividerLine: {
    height: 1,
    width: "100%",
    backgroundColor: GameColors.divider,
  },
  centerContent: {
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  scoreContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreLarge: {
    fontSize: 36,
    fontWeight: "700",
    lineHeight: 42,
  },
  scoreSeparator: {
    fontSize: 24,
    fontWeight: "400",
    color: GameColors.divider,
    marginHorizontal: Spacing.md,
  },
  instructionText: {
    fontSize: 13,
    color: GameColors.neutralDark,
    opacity: 0.7,
    marginTop: Spacing.xs,
  },
  resultContainer: {
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  resultText: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  primaryButton: {
    backgroundColor: GameColors.victoryGold,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  resetButtonText: {
    fontSize: 13,
    color: GameColors.neutralDark,
    opacity: 0.7,
  },
});
