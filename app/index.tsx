import { DeviceMotion } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, View } from "react-native";

interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
}

interface GroundPad {
  width: number;
  x: number;
  y: number;
}

function isPlayerIntersectingPad(player: Player, pad: GroundPad): boolean {
  const satTop = player.y > pad.y;
  const satBottom = player.y + player.height < pad.y;
  const satLeft = player.x > pad.x + pad.width;
  const satRight = player.x + player.width < pad.x;

  return !(satTop || satBottom || satLeft || satRight);
}

export default function Index() {
  const [, forceUpdate] = useState({});

  const game = useRef({
    player: {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      width: 16,
      height: 16,
    } satisfies Player,
    launchPad: {
      x: 100,
      y: 150,
      width: 50,
    } satisfies GroundPad,
    landingPad: {
      x: 350,
      y: 150,
      width: 50,
    } satisfies GroundPad,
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

  function init() {
    const dimensions = Dimensions.get("window");

    game.current.launchPad.x = Math.random() * dimensions.width;
    game.current.launchPad.y = Math.random() * dimensions.height;

    game.current.landingPad.x = Math.random() * dimensions.width;
    game.current.landingPad.y = Math.random() * dimensions.height;

    game.current.player.vx = 0;
    game.current.player.vy = 0;

    game.current.player.x =
      game.current.launchPad.x +
      game.current.launchPad.width / 2 -
      game.current.player.width / 2;
    game.current.player.y =
      game.current.launchPad.y - game.current.player.height;
  }

  useEffect(() => {
    setTimeout(() => {
      init();
    }, 50);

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

      // Handle launch pad collision
      if (
        isPlayerIntersectingPad(game.current.player, game.current.launchPad)
      ) {
        game.current.player.vy = Math.min(game.current.player.vy, 0);

        game.current.player.y = Math.min(
          game.current.player.y,
          game.current.launchPad.y - game.current.player.height
        );
      }

      // Handle win condition
      if (
        isPlayerIntersectingPad(game.current.player, game.current.landingPad)
      ) {
        init();
      }

      // Handle out of bounds
      const dimensions = Dimensions.get("window");
      if (
        game.current.player.x < -game.current.player.width ||
        game.current.player.x > dimensions.width ||
        game.current.player.y < -game.current.player.height ||
        game.current.player.y > dimensions.height
      ) {
        init();
      }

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
          width: game.current.player.width,
          height: game.current.player.height,
          backgroundColor: "black",
        }}
      />

      {/* Launch pad */}
      <View
        style={{
          position: "absolute",
          left: game.current.launchPad.x,
          top: game.current.launchPad.y,
          width: game.current.launchPad.width,
          height: 8,
          backgroundColor: "black",
        }}
      />

      {/* Landing pad */}
      <View
        style={{
          position: "absolute",
          left: game.current.landingPad.x,
          top: game.current.landingPad.y,
          width: game.current.landingPad.width,
          height: 8,
          backgroundColor: "red",
        }}
      />
    </Pressable>
  );
}
