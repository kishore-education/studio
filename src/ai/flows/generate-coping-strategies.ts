'use server';

/**
 * @fileOverview An AI agent that generates personalized coping strategies for students experiencing stress or anxiety.
 *
 * - generateCopingStrategies - A function that generates coping strategies based on user input.
 * - GenerateCopingStrategiesInput - The input type for the generateCopingStrategies function.
 * - GenerateCopingStrategiesOutput - The return type for the generateCopingStrategies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCopingStrategiesInputSchema = z.object({
  feeling: z
    .string()
    .describe("The student's feeling, such as stress or anxiety."),
  situation: z
    .string()
    .describe("The situation causing the student's feeling."),
});
export type GenerateCopingStrategiesInput = z.infer<typeof GenerateCopingStrategiesInputSchema>;

const GenerateCopingStrategiesOutputSchema = z.object({
  strategies: z
    .string()
    .describe('A list of personalized coping strategies for the student.'),
});
export type GenerateCopingStrategiesOutput = z.infer<typeof GenerateCopingStrategiesOutputSchema>;

export async function generateCopingStrategies(
  input: GenerateCopingStrategiesInput
): Promise<GenerateCopingStrategiesOutput> {
  return generateCopingStrategiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCopingStrategiesPrompt',
  input: {schema: GenerateCopingStrategiesInputSchema},
  output: {schema: GenerateCopingStrategiesOutputSchema},
  prompt: `You are a mental health expert providing coping strategies to students.

  Based on the student's feelings and the situation they are in, provide a list of personalized coping strategies.

  Feeling: {{{feeling}}}
  Situation: {{{situation}}}
  \n  Provide the strategies in a numbered list.
  `,
});

const generateCopingStrategiesFlow = ai.defineFlow(
  {
    name: 'generateCopingStrategiesFlow',
    inputSchema: GenerateCopingStrategiesInputSchema,
    outputSchema: GenerateCopingStrategiesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
