import { DeviceMotion } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

export default function Index() {
  const [, forceUpdate] = useState({});

  const game = useRef({
    player: {
      x: 0,
      y: 0,
    },
    input: {
      angle: 0,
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
      game.current.player.x += game.current.input.angle;

      forceUpdate({});
      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }, []);

  return (
    <View>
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
    </View>
  );
}
