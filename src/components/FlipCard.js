// src/components/FlipCard.js
import React from 'react';
import { TouchableWithoutFeedback, StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';

export default function FlipCard({ front, back, style }) {
  const rotation = useSharedValue(0);

  const frontAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{
      rotateY: `${interpolate(rotation.value, [0, 180], [0, 180])}deg`
    }],
    backfaceVisibility: 'hidden',
  }));

  const backAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{
      rotateY: `${interpolate(rotation.value, [0, 180], [180, 360])}deg`
    }],
    backfaceVisibility: 'hidden',
  }));

  function flipCard() {
    const next = rotation.value >= 90 ? 0 : 180;
    rotation.value = withSpring(next, { damping: 10, stiffness: 100 });
  }

  return (
    <TouchableWithoutFeedback onPress={flipCard}>
      <View style={[styles.container, style]}>
        <Animated.View style={[styles.flipCard, frontAnimatedStyle]}>
          {front}
        </Animated.View>
        <Animated.View style={[styles.flipCard, styles.flipCardBack, backAnimatedStyle]}>
          {back}
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 3.5,
    marginBottom: 12,
  },
  flipCard: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
  },
  flipCardBack: {
    transform: [{ rotateY: '180deg' }],
  },
});
