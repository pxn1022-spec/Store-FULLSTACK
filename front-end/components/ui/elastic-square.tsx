"use client"
import { motion } from "framer-motion"

export const ElasticSquare = () => (
  <div className="flex h-12 w-12 items-end justify-center border-b-2 border-zinc-200 dark:border-zinc-800">
    <motion.div
      className="h-6 w-6 origin-bottom rounded-sm bg-zinc-800 dark:bg-white"
      animate={{
        y: [0, -20, 0],
        scaleY: [0.7, 1.2, 0.7],
        scaleX: [1.3, 0.8, 1.3],
      }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
    />
  </div>
)
