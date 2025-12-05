import java.util.*;

public class ShutTheBoxGame {
    private static final int MAX_TILE = 12;
    private boolean[] tilesClosed = new boolean[MAX_TILE + 1];
    private Random random = new Random();
    private Scanner scanner = new Scanner(System.in);
    private int playersCount;
    private int[] scores;
    private List<String> playerNames = new ArrayList<>();
    private int currentPlayer = 0;
    private int round = 1;
    private static final int MAX_ROUNDS = 3;

    public static void main(String[] args) {
        ShutTheBoxGame game = new ShutTheBoxGame();
        game.startGame();
    }

    private void startGame() {
        printHeader("🎲 WELCOME TO SHUT THE BOX! 🎲");
        setupPlayers();
        
        while (round <= MAX_ROUNDS) {
            printHeader("ROUND " + round);
            playRound();
            round++;
        }
        
        showFinalResults();
    }

    private void setupPlayers() {
        System.out.print("Enter number of players (1-4): ");
        playersCount = readInt(1, 4);
        scores = new int[playersCount];
        scanner.nextLine(); // consume newline
        
        for (int i = 0; i < playersCount; i++) {
            System.out.print("Enter name for Player " + (i + 1) + ": ");
            String name = scanner.nextLine().trim();
            playerNames.add(name.isEmpty() ? "Player " + (i + 1) : name);
        }
    }

    private void playRound() {
        for (currentPlayer = 0; currentPlayer < playersCount; currentPlayer++) {
            playPlayerTurn();
        }
    }

    private void playPlayerTurn() {
        resetTiles();
        String playerName = playerNames.get(currentPlayer);
        int turnScore = 0;
        boolean turnOver = false;
        
        printHeader(playerName + "'s TURN");
        
        while (!turnOver) {
            System.out.println("\n" + getTilesDisplay());
            System.out.print("Press Enter to roll the dice...");
            scanner.nextLine();
            
            int roll = rollDice();
            System.out.println("\n" + getDiceArt(roll));
            System.out.println("You rolled: " + roll);
            
            if (!hasValidMove(roll)) {
                System.out.println("No valid moves available. Turn over!");
                turnOver = true;
                continue;
            }
            
            List<Integer> chosenTiles = getPlayerMove(roll);
            closeTiles(chosenTiles);
            turnScore += chosenTiles.stream().mapToInt(Integer::intValue).sum();
            
            if (allTilesClosed()) {
                System.out.println("\n🎉 " + playerName + " SHUT THE BOX! 🎉");
                turnScore *= 2; // Bonus for shutting the box
                turnOver = true;
            }
        }
        
        scores[currentPlayer] += turnScore;
        System.out.println("\n" + playerName + "'s score this turn: " + turnScore);
        System.out.println("Total score: " + scores[currentPlayer]);
        System.out.print("\nPress Enter to continue...");
        scanner.nextLine();
    }

    private String getTilesDisplay() {
        StringBuilder sb = new StringBuilder();
        sb.append("╔══════════════════════╗\n");
        sb.append("║    TILES (1-12)      ║\n");
        sb.append("╠══════════════════════╣\n");
        
        for (int i = 1; i <= MAX_TILE; i++) {
            if (tilesClosed[i]) {
                sb.append("║ [").append(i).append("] ");
            } else {
                sb.append("║  ").append(i).append("  ");
            }
            
            if (i % 3 == 0) {
                sb.append("║\n");
                if (i < MAX_TILE) {
                    sb.append("╟──────────────────────╢\n");
                }
            }
        }
        
        sb.append("╚══════════════════════╝");
        return sb.toString();
    }

    private String getDiceArt(int value) {
        String[] diceFaces = {
            "┌───────┐\n│       │\n│   ●   │\n│       │\n└───────┘",  // 1
            "┌───────┐\n│ ●     │\n│       │\n│     ● │\n└───────┘",  // 2
            "┌───────┐\n│ ●     │\n│   ●   │\n│     ● │\n└───────┘",  // 3
            "┌───────┐\n│ ●   ● │\n│       │\n│ ●   ● │\n└───────┘",  // 4
            "┌───────┐\n│ ●   ● │\n│   ●   │\n│ ●   ● │\n└───────┘",  // 5
            "┌───────┐\n│ ●   ● │\n│ ●   ● │\n│ ●   ● │\n└───────┘"   // 6
        };
        
        if (value >= 2 && value <= 12) {
            if (value <= 6) {
                return diceFaces[value - 1];
            } else {
                // For values > 6, show two dice
                int die1 = Math.min(6, value - 1);
                int die2 = value - die1;
                String[] lines1 = diceFaces[die1 - 1].split("\n");
                String[] lines2 = diceFaces[die2 - 1].split("\n");
                StringBuilder result = new StringBuilder();
                for (int i = 0; i < lines1.length; i++) {
                    result.append(lines1[i]).append("   ").append(lines2[i]).append("\n");
                }
                return result.toString();
            }
        }
        return "Roll: " + value;
    }

    private void showFinalResults() {
        printHeader("🏆 FINAL RESULTS 🏆");
        
        // Create a list of entries to sort
        List<Map.Entry<String, Integer>> sortedScores = new ArrayList<>();
        for (int i = 0; i < playerNames.size(); i++) {
            sortedScores.add(new AbstractMap.SimpleEntry<>(playerNames.get(i), scores[i]));
        }
        
        // Sort by score (descending)
        sortedScores.sort((a, b) -> b.getValue() - a.getValue());
        
        // Display results
        for (int i = 0; i < sortedScores.size(); i++) {
            String place;
            switch (i) {
                case 0: place = "🥇 1st"; break;
                case 1: place = "🥈 2nd"; break;
                case 2: place = "🥉 3rd"; break;
                default: place = (i + 1) + "th";
            }
            System.out.printf("%-6s %-15s %d points%n", 
                place, 
                sortedScores.get(i).getKey(), 
                sortedScores.get(i).getValue());
        }
        
        System.out.println("\nThanks for playing! 🎲");
    }

    private void printHeader(String text) {
        System.out.println("\n" + "=".repeat(50));
        System.out.println(" ".repeat((50 - text.length()) / 2) + text);
        System.out.println("=".repeat(50) + "\n");
    }

    // ... [Rest of your existing helper methods remain the same] ...
    private int rollDice() {
        int sumOpenTiles = sumOpenTiles();
        if (sumOpenTiles <= 6) {
            return random.nextInt(6) + 1;
        }
        return (random.nextInt(6) + 1) + (random.nextInt(6) + 1);
    }

    private boolean hasValidMove(int diceRoll) {
        List<Integer> openTiles = new ArrayList<>();
        for (int i = 1; i <= MAX_TILE; i++) {
            if (!tilesClosed[i]) openTiles.add(i);
        }
        return canSumToTarget(openTiles, diceRoll);
    }

    private boolean canSumToTarget(List<Integer> tiles, int target) {
        if (target == 0) return true;
        if (tiles.isEmpty() || target < 0) return false;
        List<Integer> remaining = new ArrayList<>(tiles);
        int num = remaining.remove(0);
        return canSumToTarget(remaining, target - num) || canSumToTarget(remaining, target);
    }

    private List<Integer> getPlayerMove(int diceRoll) {
        while (true) {
            System.out.print("Enter tiles to close (sum to " + diceRoll + "): ");
            String input = scanner.nextLine().trim();
            if (input.isEmpty()) {
                System.out.println("Please enter at least one tile number.");
                continue;
            }
            
            List<Integer> chosenTiles = new ArrayList<>();
            try {
                String[] parts = input.split("\\s+");
                for (String part : parts) {
                    int tile = Integer.parseInt(part);
                    if (tile < 1 || tile > MAX_TILE) {
                        throw new NumberFormatException();
                    }
                    chosenTiles.add(tile);
                }
                
                // Validate the move
                if (chosenTiles.stream().mapToInt(Integer::intValue).sum() == diceRoll) {
                    // Check if all chosen tiles are open
                    for (int tile : chosenTiles) {
                        if (tilesClosed[tile]) {
                            System.out.println("Tile " + tile + " is already closed!");
                            throw new NumberFormatException();
                        }
                    }
                    return chosenTiles;
                } else {
                    System.out.println("Selected tiles must sum to " + diceRoll);
                }
            } catch (NumberFormatException e) {
                System.out.println("Please enter valid tile numbers between 1 and " + MAX_TILE);
            }
        }
    }

    private void closeTiles(List<Integer> tiles) {
        for (int tile : tiles) {
            tilesClosed[tile] = true;
        }
    }

    private boolean allTilesClosed() {
        for (int i = 1; i <= MAX_TILE; i++) {
            if (!tilesClosed[i]) return false;
        }
        return true;
    }

    private int sumOpenTiles() {
        int sum = 0;
        for (int i = 1; i <= MAX_TILE; i++) {
            if (!tilesClosed[i]) sum += i;
        }
        return sum;
    }

    private void resetTiles() {
        Arrays.fill(tilesClosed, false);
    }

    private int readInt(int min, int max) {
        while (true) {
            try {
                int val = scanner.nextInt();
                if (val >= min && val <= max) {
                    return val;
                }
                System.out.print("Please enter a number between " + min + " and " + max + ": ");
            } catch (InputMismatchException e) {
                System.out.print("Invalid input. Please enter a number: ");
                scanner.next(); // consume the invalid input
            }
        }
    }
}