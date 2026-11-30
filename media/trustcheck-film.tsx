import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export function HeroFilm() {
  const frame = useCurrentFrame();
  const time = (frame % 300) / 300;
  const angle = time * 360;
  const drift = Math.sin(time * Math.PI * 2) * 22;
  const glow = interpolate(Math.sin(time * Math.PI * 2), [-1, 1], [0.35, 0.56]);

  return (
    <AbsoluteFill style={{ background: "#0b1530", overflow: "hidden", perspective: 1100 }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 67% 48%, #3455a7 0%, #16254e 38%, #0b1530 72%)", opacity: glow }} />
      <div style={{
        position: "absolute", width: 750, height: 750, top: -10, right: 0,
        borderRadius: "50%", border: "1px solid #789ff46b",
        boxShadow: "inset 0 0 90px #356be14d, 0 0 100px #5b84e02b",
        transform: `rotateY(${angle}deg) rotateZ(-23deg) translateY(${drift}px)`,
      }} />
      {[0, 1, 2, 3, 4].map((index) => (
        <div key={index} style={{
          position: "absolute", width: 630 + index * 80, height: 260 + index * 43,
          top: 240 - index * 18, right: 30 - index * 37,
          border: `1px solid ${index % 2 ? "#ffad7852" : "#a2bbff5c"}`,
          borderRadius: "50%",
          transform: `rotate(-27deg) rotateY(${angle * (index % 2 ? -1 : 1) + index * 25}deg) translateY(${drift / (index + 1)}px)`,
        }} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((index) => {
        const x = 690 + index * 73;
        const y = 115 + (index % 3) * 190 + Math.sin(time * Math.PI * 2 + index) * 14;
        return <div key={index} style={{
          position: "absolute", left: x, top: y, width: index % 2 ? 7 : 11, height: index % 2 ? 7 : 11,
          borderRadius: "50%", background: index % 2 ? "#ffb384" : "#bdcfff",
          boxShadow: "0 0 35px 8px #7a99ff75",
        }} />;
      })}
      <AbsoluteFill style={{ background: "linear-gradient(90deg,#0b1530 0%,#0b1530a0 40%,transparent 80%)" }} />
    </AbsoluteFill>
  );
}
