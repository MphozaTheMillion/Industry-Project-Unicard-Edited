'use server';
/**
 * @fileOverview An AI flow to validate a user's ID photo.
 *
 * - validatePhoto - A function that analyzes a photo to ensure it meets ID card requirements.
 * - ValidatePhotoInput - The input type for the validatePhoto function.
 * - ValidatePhotoOutput - The return type for the validatePhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidatePhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person for a digital ID card, as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ValidatePhotoInput = z.infer<typeof ValidatePhotoInputSchema>;

const ValidatePhotoOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the photo is valid for an ID card.'),
  reason: z
    .string()
    .describe(
      'A brief, user-friendly reason why the photo is invalid. This will be empty if the photo is valid.'
    ),
});
export type ValidatePhotoOutput = z.infer<typeof ValidatePhotoOutputSchema>;

export async function validatePhoto(
  input: ValidatePhotoInput
): Promise<ValidatePhotoOutput> {
  return validatePhotoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validatePhotoPrompt',
  input: {schema: ValidatePhotoInputSchema},
  output: {schema: ValidatePhotoOutputSchema},
  prompt: `You are an AI assistant that validates user-submitted photos for a digital ID card.
The photo must meet the following criteria:
- Only one person in the photo.
- The person should be looking directly at the camera.
- The photo should be taken from the neck up.
- The face must be centered and not too close or too far.
- The face must be evenly lit, with no harsh shadows or strong backlighting.
- The person's eyes must be open and their mouth closed with a neutral expression.
- No hats, sunglasses, or other accessories obscuring the face.
- The background should be plain and not busy.

Analyze the provided photo and determine if it's valid.

Photo: {{media url=photoDataUri}}

If the photo is invalid, provide a single, short, user-friendly reason. For example: "Face is not centered." or "Multiple people detected."
If it is valid, the reason should be an empty string.`,
});

const validatePhotoFlow = ai.defineFlow(
  {
    name: 'validatePhotoFlow',
    inputSchema: ValidatePhotoInputSchema,
    outputSchema: ValidatePhotoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
