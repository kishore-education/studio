'use server';
/**
 * @fileOverview This file defines a Genkit flow for identifying relevant counselors based on a student's needs and preferences.
 *
 * - identifyRelevantCounselors - A function that takes student input and returns a list of relevant counselors.
 * - IdentifyRelevantCounselorsInput - The input type for the identifyRelevantCounselors function.
 * - IdentifyRelevantCounselorsOutput - The return type for the identifyRelevantCounselors function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyRelevantCounselorsInputSchema = z.object({
  needs: z.string().describe('The student\'s specific mental health needs and preferences.'),
  counselorDirectory: z.string().describe('A string containing a directory of counselors and their specializations'),
});
export type IdentifyRelevantCounselorsInput = z.infer<typeof IdentifyRelevantCounselorsInputSchema>;

const IdentifyRelevantCounselorsOutputSchema = z.object({
  relevantCounselors: z.array(z.string()).describe('A list of counselor names who are relevant to the student\'s needs.'),
});
export type IdentifyRelevantCounselorsOutput = z.infer<typeof IdentifyRelevantCounselorsOutputSchema>;

export async function identifyRelevantCounselors(input: IdentifyRelevantCounselorsInput): Promise<IdentifyRelevantCounselorsOutput> {
  return identifyRelevantCounselorsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyRelevantCounselorsPrompt',
  input: {schema: IdentifyRelevantCounselorsInputSchema},
  output: {schema: IdentifyRelevantCounselorsOutputSchema},
  prompt: `You are an AI assistant designed to help students find relevant counselors based on their needs.

  Given the following student needs:
  {{needs}}

  And the following counselor directory:
  {{counselorDirectory}}

  Identify the counselors who are best suited to support the student's specific mental health concerns. Return a list of counselor names. Do not include any additional information in the response. Only the names.
  `,
});

const identifyRelevantCounselorsFlow = ai.defineFlow(
  {
    name: 'identifyRelevantCounselorsFlow',
    inputSchema: IdentifyRelevantCounselorsInputSchema,
    outputSchema: IdentifyRelevantCounselorsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
