export const butterSpring = {
  type: "spring" as const,
  stiffness: 300,
  damping: 25,
  mass: 0.8,
};

export const butterFloat = {
  type: "spring" as const,
  stiffness: 120,
  damping: 14,
  mass: 1,
};

export const butterSnappy = {
  type: "spring" as const,
  stiffness: 450,
  damping: 40,
  mass: 1,
};

export const MOTION_INTENSITY = 1;

export const reducedMotionFallback = {
  type: "tween" as const,
  duration: 0,
};
