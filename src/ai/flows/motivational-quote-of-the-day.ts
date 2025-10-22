'use server';

/**
 * @fileOverview Generates a daily motivational quote relevant to academic life.
 *
 * - getMotivationalQuote - A function that returns a motivational quote.
 * - MotivationalQuoteOutput - The return type for the getMotivationalQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MotivationalQuoteOutputSchema = z.object({
  quote: z.string().describe('A motivational quote relevant to academic life.'),
});

export type MotivationalQuoteOutput = z.infer<
  typeof MotivationalQuoteOutputSchema
>;

export async function getMotivationalQuote(): Promise<MotivationalQuoteOutput> {
  return motivationalQuoteFlow({});
}

const prompt = ai.definePrompt({
  name: 'motivationalQuotePrompt',
  output: {schema: MotivationalQuoteOutputSchema},
  prompt: `You are a motivational speaker who specializes in inspiring students. Generate a short, unique motivational quote relevant to academic life. The quote should be no more than 20 words.

  Output the quote in the following format:
  {
    "quote": "The motivational quote"
  }`,
});

const motivationalQuoteFlow = ai.defineFlow(
  {
    name: 'motivationalQuoteFlow',
    outputSchema: MotivationalQuoteOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
