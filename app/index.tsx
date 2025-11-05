import { DeviceMotion } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

export default function Index() {
  const [, forceUpdate] = useState({});

  const game = useRef({
    player: {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
    },
    input: {
      angle: 0,
      engine: false,
    },
  });

  // Detect device motion
  useEffect(() => {
    const subscription = DeviceMotion.addListener((event) => {
      game.current.input.angle = event.rotation.beta;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const update = (time: number) => {
      // TODO: compute automatically based on frame time
      const delta = 1 / 60;

      // Add gravity to velocity
      game.current.player.vy += delta * 50;

      // Add engine power to velocity
      if (game.current.input.engine) {
        game.current.player.vy -= delta * 200;
      }

      // Add velocity based on input angle
      game.current.player.vx += game.current.input.angle * delta * 500;

      game.current.player.x += game.current.player.vx * delta;
      game.current.player.y += game.current.player.vy * delta;

      forceUpdate({});
      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }, []);

  const onPressIn = () => {
    game.current.input.engine = true;
  };

  const onPressOut = () => {
    game.current.input.engine = false;
  };

  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    >
      {/* Player */}
      <View
        style={{
          position: "absolute",
          left: game.current.player.x,
          top: game.current.player.y,
          width: 16,
          height: 16,
          backgroundColor: "black",
        }}
      />
    </Pressable>
  );
}
