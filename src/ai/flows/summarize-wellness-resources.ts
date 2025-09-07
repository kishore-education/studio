// Summarizes wellness resources to provide students with key takeaways.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWellnessResourcesInputSchema = z.object({
  resourceText: z.string().describe('The text content of the wellness resource to summarize.'),
});

export type SummarizeWellnessResourcesInput = z.infer<typeof SummarizeWellnessResourcesInputSchema>;

const SummarizeWellnessResourcesOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the wellness resource.'),
});

export type SummarizeWellnessResourcesOutput = z.infer<typeof SummarizeWellnessResourcesOutputSchema>;

export async function summarizeWellnessResources(
  input: SummarizeWellnessResourcesInput
): Promise<SummarizeWellnessResourcesOutput> {
  return summarizeWellnessResourcesFlow(input);
}

const summarizeWellnessResourcesPrompt = ai.definePrompt({
  name: 'summarizeWellnessResourcesPrompt',
  input: {schema: SummarizeWellnessResourcesInputSchema},
  output: {schema: SummarizeWellnessResourcesOutputSchema},
  prompt: `Summarize the following wellness resource in a concise and informative way:

{{{resourceText}}}`,
});

const summarizeWellnessResourcesFlow = ai.defineFlow(
  {
    name: 'summarizeWellnessResourcesFlow',
    inputSchema: SummarizeWellnessResourcesInputSchema,
    outputSchema: SummarizeWellnessResourcesOutputSchema,
  },
  async input => {
    const {output} = await summarizeWellnessResourcesPrompt(input);
    return output!;
  }
);
