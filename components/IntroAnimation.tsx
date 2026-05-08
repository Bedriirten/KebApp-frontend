import { useEffect } from "react";
import { Image, StyleSheet, Text, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";

import { uiColors, uiSpacing } from "./ui/theme";

const logoSource = require("../assets/images/logo.png");
const developerSignatureSource = require("../assets/images/itachi.png");
const LOGO_SIZE = 168;

type IntroAnimationProps = {
  onFinish: () => void;
};

type LogoPieceProps = {
  cropX: number;
  cropY: number;
  width: number;
  height: number;
  fromX: number;
  fromY: number;
  explodeX: number;
  explodeY: number;
  delay: number;
  finalBurst: SharedValue<number>;
};

function LogoPiece({
  cropX,
  cropY,
  width,
  height,
  fromX,
  fromY,
  explodeX,
  explodeY,
  delay,
  finalBurst,
}: LogoPieceProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withSpring(1, {
        damping: 16,
        stiffness: 120,
        mass: 0.85,
      })
    );
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const burst = finalBurst.value;

    return {
      opacity: progress.value,
      transform: [
        {
          translateX:
            fromX * (1 - progress.value) + explodeX * burst,
        },
        {
          translateY:
            fromY * (1 - progress.value) + explodeY * burst,
        },
        { scale: 0.72 + progress.value * 0.28 + burst * 0.2 },
        { rotate: `${(1 - progress.value) * 16 + burst * 32}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: cropX,
          top: cropY,
          width,
          height,
        },
        animatedStyle,
      ]}
    >
      <Image
        source={logoSource}
        style={[
          styles.logoImage,
          {
            left: -cropX,
            top: -cropY,
          },
        ]}
      />
    </Animated.View>
  );
}

export function IntroAnimation({ onFinish }: IntroAnimationProps) {
  const { width, height } = useWindowDimensions();
  const logoScale = useSharedValue(0.92);
  const logoRotation = useSharedValue(0);
  const finalBurst = useSharedValue(0);
  const fadeOut = useSharedValue(1);

  useEffect(() => {
    logoScale.value = withDelay(
      1450,
      withSequence(
        withTiming(1.12, {
          duration: 180,
          easing: Easing.out(Easing.cubic),
        }),
        withSpring(1, {
          damping: 10,
          stiffness: 120,
        })
      )
    );

    logoRotation.value = withDelay(
      1760,
      withTiming(360, {
        duration: 640,
        easing: Easing.inOut(Easing.cubic),
      })
    );

    finalBurst.value = withDelay(
      2360,
      withTiming(1, {
        duration: 560,
        easing: Easing.inOut(Easing.cubic),
      })
    );

    fadeOut.value = withDelay(
      2920,
      withTiming(
        0,
        {
          duration: 180,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished) {
            runOnJS(onFinish)();
          }
        }
      )
    );
  }, [fadeOut, finalBurst, logoRotation, logoScale, onFinish]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: fadeOut.value,
  }));

  const logoStageStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${logoRotation.value + finalBurst.value * 210}deg` },
      { scale: logoScale.value + finalBurst.value * 4.8 },
    ],
  }));

  const titleBlockStyle = useAnimatedStyle(() => ({
    opacity: 1 - finalBurst.value,
    transform: [{ translateY: finalBurst.value * 18 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        {
          width,
          height,
        },
        overlayStyle,
      ]}
    >
      <Animated.View style={[styles.logoStage, logoStageStyle]}>
        <LogoPiece
          cropX={0}
          cropY={0}
          width={84}
          height={84}
          fromX={-110}
          fromY={-48}
          explodeX={-42}
          explodeY={-34}
          delay={220}
          finalBurst={finalBurst}
        />
        <LogoPiece
          cropX={84}
          cropY={0}
          width={84}
          height={84}
          fromX={104}
          fromY={-70}
          explodeX={46}
          explodeY={-36}
          delay={430}
          finalBurst={finalBurst}
        />
        <LogoPiece
          cropX={0}
          cropY={84}
          width={84}
          height={84}
          fromX={-80}
          fromY={92}
          explodeX={-38}
          explodeY={44}
          delay={640}
          finalBurst={finalBurst}
        />
        <LogoPiece
          cropX={84}
          cropY={84}
          width={84}
          height={84}
          fromX={96}
          fromY={86}
          explodeX={48}
          explodeY={42}
          delay={840}
          finalBurst={finalBurst}
        />
      </Animated.View>

      <Animated.View style={[styles.titleBlock, titleBlockStyle]}>
        <Text style={styles.title}>KebApp</Text>
        <Text style={styles.subtitle}>Sıcak lezzetler hazırlanıyor</Text>
      </Animated.View>

      <Image source={developerSignatureSource} style={styles.developerSignature} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.background,
  },
  logoStage: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  piece: {
    position: "absolute",
    overflow: "hidden",
  },
  logoImage: {
    position: "absolute",
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    resizeMode: "contain",
  },
  titleBlock: {
    position: "absolute",
    bottom: 88,
    alignItems: "center",
    gap: uiSpacing.xs,
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: uiColors.primary,
    letterSpacing: 0.4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "700",
    color: uiColors.textMuted,
  },
  developerSignature: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 46,
    height: 46,
    resizeMode: "contain",
    opacity: 0.82,
  },
});
