import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Animated,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Button from "../../components/button";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ShootingStar } from "../../components/floatingIcon";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";

// Temporary dummy data
const DUMMY_LETTERS = [
  {
    id: 1,
    title: "Hint: It's in our bucket list!",
    unlockAt: new Date(2026, 10, 15, 12, 0, 0).getTime(),
    text: `Onto the Claypan for a pottery painting session!`,
  },
  {
    id: 2,
    title: "Hint: One of your favorite activities!",
    unlockAt: new Date(2026, 10, 15, 15, 15, 0).getTime(),
    text: `Is... is.. is it... ICE SKATING TIME??`,
  },
  {
    id: 3,
    title: "Hint: Oops, in our bucket list again!",
    unlockAt: new Date(2026, 10, 15, 17, 0, 0).getTime(),
    text: `A nice dinner at the Mill on the River to bring an end to our day.`,
  },
];

export default function LetterPage() {
  const { colors } = useThemeProvider();
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [openedLetters, setOpenedLetters] = useState<number[]>([]);

  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const currentLetter = DUMMY_LETTERS[currentLetterIndex];
  const isOpened = openedLetters.includes(currentLetter.id);

  // Countdown for the currently selected letter
  useEffect(() => {
    const updateCountdown = () => {
      const difference = Math.max(0, currentLetter.unlockAt - Date.now());

      setRemainingTime(difference);
      setIsUnlocked(difference <= 0);
    };

    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [currentLetterIndex]);

  // Envelope bouncing animation
  useEffect(() => {
    if (isUnlocked || isOpened) {
      bounceAnim.stopAnimation();
      scaleAnim.stopAnimation();

      bounceAnim.setValue(0);
      scaleAnim.setValue(1);

      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        // Move up while shrinking
        Animated.parallel([
          Animated.timing(bounceAnim, {
            toValue: -18,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),

        // Move down while growing
        Animated.parallel([
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [isUnlocked, isOpened, bounceAnim, scaleAnim]);

  // Format countdown
  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  // Open current letter
  const handleOpen = () => {
    if (!isUnlocked) return;

    setOpenedLetters((previous) =>
      previous.includes(currentLetter.id)
        ? previous
        : [...previous, currentLetter.id],
    );
  };

  // Navigate between letters
  const handlePrevious = () => {
    setCurrentLetterIndex((previous) => Math.max(0, previous - 1));
  };

  const handleNext = () => {
    setCurrentLetterIndex((previous) =>
      Math.min(DUMMY_LETTERS.length - 1, previous + 1),
    );
  };

  return (
    <LinearGradient
      colors={["#FFF7F3", "#FCEDE8", "#E8B5AD"]}
      locations={[0, 0.65, 1]}
      style={styles.container}
    >
      <StatusBar barStyle={`${"dark"}-content`} />
      <Text style={styles.subtitle}>WHAT ARE WE GOING TO BE DOING?</Text>

      <Text style={styles.title}>{currentLetter.title}</Text>

      {/* Envelope */}
      <View style={styles.envelopeContainer}>
        <Animated.View
          style={{
            transform: [{ translateY: bounceAnim }, { scale: scaleAnim }],
          }}
        >
          <Image
            source={
              isOpened
                ? require("../../../assets/open-letter.svg")
                : require("../../../assets/letter.svg")
            }
            style={styles.envelope}
            contentFit="contain"
          />
        </Animated.View>
      </View>

      {/* Locked state */}
      {!isOpened && !isUnlocked && (
        <>
          <Text style={styles.description}>Try taking a few guesses!</Text>

          <Text style={styles.countdown}>{formatTime(remainingTime)}</Text>

          <Text style={styles.countdownLabel}>HOURS : MINUTES : SECONDS</Text>

          <Text style={styles.lockedText}>♡ Patience! It isn't time yet ♡</Text>
        </>
      )}

      {/* Unlocked state */}
      {!isOpened && isUnlocked && (
        <>
          <Text style={styles.description}>OMG it's time!</Text>

          <Button
            text="Open Letter"
            style={styles.openButton}
            onPress={handleOpen}
            // icon={<Ionicons name="heart-outline" size={20} color={"white"} />}
            iconShown={false}
          />
        </>
      )}

      {/* Opened state */}
      {isOpened && (
        <View style={styles.letterContainer}>
          <Text style={styles.letterHeading}>TA-DA!</Text>

          <Text style={styles.letterText}>{currentLetter.text}</Text>
        </View>
      )}

      {/* Navigation */}
      <View style={styles.navigationContainer}>
        <Button
          onPress={handlePrevious}
          iconShown={false}
          textColor="#9E5F58"
          text="Back"
          style={[
            { width: "25%", backgroundColor: "#FCEDE8" },
            currentLetterIndex === 0 && styles.disabledButton,
          ]}
          disable={currentLetterIndex + 1 == 1}
        />

        <Text style={styles.pageIndicator}>
          {currentLetterIndex + 1} / {DUMMY_LETTERS.length}
        </Text>

        <Button
          onPress={handleNext}
          iconShown={false}
          textColor="#9E5F58"
          text="Next"
          style={[
            { width: "25%", backgroundColor: "#FCEDE8" },
            currentLetterIndex === DUMMY_LETTERS.length - 1 &&
              styles.disabledButton,
          ]}
          disable={currentLetterIndex + 1 == DUMMY_LETTERS.length}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 45,
  },

  subtitle: {
    color: "#9E5F58",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 3,
    marginBottom: 10,
  },

  title: {
    color: "#4A2927",
    fontSize: 27,
    fontWeight: "700",
    textAlign: "center",
  },

  envelopeContainer: {
    height: 280,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  envelope: {
    width: 230,
    height: 230,
  },

  description: {
    color: "#76504B",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 18,
  },

  countdown: {
    color: "#9E5F58",
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: 2,
  },

  countdownLabel: {
    color: "#76504B",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 8,
  },

  lockedText: {
    color: "#76504B",
    fontSize: 13,
    marginTop: 25,
  },

  openButton: {
    backgroundColor: "#C98278",
    width: "50%",
  },

  openButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  letterContainer: {
    backgroundColor: "#FFFDFC",
    width: "100%",
    padding: 22,
    borderRadius: 18,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#D8C2BC",
  },

  letterHeading: {
    color: "#9E5F58",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 15,
  },

  letterText: {
    color: "#4A2927",
    fontSize: 15,
    lineHeight: 25,
    textAlign: "center",
  },

  navigationContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 30,
  },

  navigationButton: {
    backgroundColor: "#FCEDE8",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },

  navigationText: {
    color: "#9E5F58",
    fontSize: 15,
    fontWeight: "600",
  },

  pageIndicator: {
    color: "#76504B",
    fontSize: 14,
  },

  disabledButton: {
    opacity: 0.35,
  },
});
