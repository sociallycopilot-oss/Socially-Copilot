export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

export const floatingAnimation = (delay = 0, duration = 5) => ({
  y: [0, -16, 0, -8, 0],
  x: [0, 8, 0, -8, 0],
  rotate: [0, 4, -4, 2, 0],
  transition: {
    duration,
    repeat: Infinity,
    ease: "easeInOut" as const,
    delay,
  },
});
