import { z } from "zod";
export const blocks = [
  "Equation",
  "Image",
  "Callout",
  "Pull quote",
  "Definition",
  "Theorem",
  "Proof",
  "Example",
  "Exercise",
  "Hint",
  "Solution",
  "References",
  "Quiz",
  "Parabola",
  "Orbit",
  "Visualization",
  "BinarySearch",
  "Footnote",
] as const;
export const blockSchema = z
  .object({
    type: z.enum(blocks),
    text: z.string().max(10000),
    caption: z.string().max(500).optional(),
    src: z
      .string()
      .regex(/^(https?:\/\/|\/(?!\/))[^\s]+$/)
      .optional(),
    options: z.array(z.string().min(1).max(500)).min(2).max(12).optional(),
    answer: z.int().nonnegative().optional(),
    value: z.number().min(-2).max(2).optional(),
  })
  .refine(
    (b) =>
      b.type !== "Quiz" ||
      (b.options && b.answer !== undefined && b.answer < b.options.length),
  )
  .refine((b) => b.type !== "Image" || b.src);
export type Block = z.infer<typeof blockSchema>;
