# Rock Paper Scissors - Design Guidelines

## Brand Identity

**Purpose**: A playful face-to-face game where two players compete in Rock Paper Scissors on a shared device, with the tension of randomized card positions adding strategic uncertainty.

**Aesthetic Direction**: **Playful/toy-like** with a competitive edge
- Rounded, tactile elements that feel like physical game cards
- Bouncy animations and delightful micro-interactions
- High contrast for split-screen clarity
- Energetic, engaging, designed to provoke friendly rivalry

**Memorable Element**: The split-screen symmetry with inverted Player 2 view creates a unique tabletop game experience - both players face their own "side" of the device.

## Navigation Architecture

**Root Navigation**: Single-screen game (stack-only)

**Screens**:
1. **Game Screen** - Main split-screen gameplay area
2. **Game Over Modal** - Match results when reaching score limit (optional, can be inline)

## Screen Specifications

### Game Screen
**Purpose**: Two players simultaneously select from 3 randomized cards and compete

**Layout**:
- No header (full-screen game experience)
- Split horizontally into two mirrored areas:
  - **Player 1 Zone** (top 50%): Normal orientation
  - **Player 2 Zone** (bottom 50%): Rotated 180° so bottom player views their cards right-side-up
- Center divider line with current score display
- Safe area insets: top = insets.top, bottom = insets.bottom

**Player Zone Components** (identical for both):
- Player label ("Player 1" / "Player 2") at the "top" of their zone
- Score indicator (large, prominent)
- 3 card slots arranged horizontally with equal spacing
- Cards show "?" when face-down, reveal rock/paper/scissors icon when picked
- Visual feedback: Selected card scales up slightly, unselected cards fade
- After both pick: Brief pause → simultaneous flip animation → result displayed

**Center Divider**:
- Horizontal line separating zones
- Score display: "3 - 2" centered on divider
- "New Round" button appears here after reveal

**States**:
1. **Waiting**: Both zones show 3 face-down cards with "?"
2. **Player Selected**: Selected card highlighted, others dimmed
3. **Both Selected**: Brief anticipation state (0.5s)
4. **Revealed**: Cards flip to show rock/paper/scissors, winner's zone pulses/glows
5. **Round Complete**: Result message, new round button active

## Color Palette

**Primary Colors**:
- Player 1 Blue: `#4A90E2` (calm, strategic)
- Player 2 Red: `#E74C3C` (energetic, competitive)
- Neutral Dark: `#2C3E50` (backgrounds, text)
- Victory Gold: `#F39C12` (winner highlights)

**Backgrounds**:
- Game Background: `#ECF0F1` (soft gray, non-distracting)
- Card Back: `#FFFFFF` (clean white cards)
- Card Face (revealed): `#34495E` (dark surface showing icons)

**Semantic**:
- Win Glow: `#F39C12` with 0.3 opacity
- Draw: `#95A5A6` (neutral gray)
- Divider Line: `#BDC3C7`

## Typography

**Font**: System font (SF Pro for iOS)
- **Hero Score**: 48pt Bold (score numbers)
- **Title**: 24pt Semibold (player labels)
- **Body**: 16pt Regular (instructions, button labels)
- **Caption**: 14pt Regular (result messages)

Text colors: `#2C3E50` on light, `#FFFFFF` on dark

## Visual Design

**Cards**:
- Size: 80pt × 100pt rounded rectangles
- Border radius: 12pt
- Face-down: White background, centered "?" in 32pt Regular, subtle shadow
- Selected: Scale 1.1, border 3pt in player color
- Revealed: Dark background (`#34495E`), white icon (60pt)

**Shadow for cards**:
- shadowOffset: {width: 0, height: 4}
- shadowOpacity: 0.15
- shadowRadius: 6

**Icons**: Use Feather icons from @expo/vector-icons
- Rock: `circle` (represents stone)
- Paper: `file` (represents sheet)
- Scissors: `scissors`

**Animations**:
- Card flip: 300ms spring animation
- Winner pulse: 500ms glow animation
- Button press: scale 0.95 with 150ms easing

## Assets to Generate

1. **icon.png** - App icon featuring rock/paper/scissors symbols in a playful arrangement
2. **splash-icon.png** - Same as app icon, shown during launch
3. **rock-illustration.png** - Stylized fist icon for rock card (if custom graphics desired instead of icons)
4. **paper-illustration.png** - Stylized hand icon for paper card
5. **scissors-illustration.png** - Stylized scissors icon for scissors card

**WHERE USED**: Illustrations #3-5 would replace Feather icons on revealed cards if you want more personality. Otherwise, use system icons as specified.

## Interaction Details

**Card Selection**:
- Tap any of 3 cards to select
- Haptic feedback on selection (light impact)
- Only one card can be selected at a time
- Cannot change selection once made

**Reveal Flow**:
1. Both players select → automatic transition
2. 500ms anticipation pause
3. Cards flip simultaneously with haptic (medium impact)
4. Winner's zone gets gold glow border
5. Scores update with brief animation
6. "New Round" button fades in at center

**New Round**:
- Tapping button shuffles card positions (randomizes which physical card holds which symbol)
- Resets both zones to waiting state
- Scores persist across rounds