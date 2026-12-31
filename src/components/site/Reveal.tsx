import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

const v: Variants = {
  // Keep all server-rendered text readable without JavaScript. Retain a subtle
  // on-enter translation rather than hiding essential content until hydration.
  resting: { opacity: 1, y: 8 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], delay: i * 0.06 },
  }),
};

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={v}
      initial="resting"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      custom={delay}
    >
      {children}
    </motion.div>
  );
}
