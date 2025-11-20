'use server';
/**
 * @fileOverview An AI flow to verify user liveness and compare faces.
 *
 * - verifyAndCompareFaces - Analyzes a video for a gesture and compares the face to a reference image.
 * - LivenessInput - The input type for the verification function.
 * - LivenessOutput - The return type for the verification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const LivenessInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A short video of a person performing a gesture, as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  referenceImageDataUri: z
    .string()
    .describe(
      "A clear reference photo of the person's face, as a data URI."
    ),
  gesture: z.string().describe('The specific gesture the user was asked to perform (e.g., "Blink your eyes").'),
});
export type LivenessInput = z.infer<typeof LivenessInputSchema>;

const LivenessOutputSchema = z.object({
  isLive: z.boolean().describe('Whether the user in the video is a live person performing the correct gesture.'),
  isMatch: z.boolean().describe('Whether the face in the video matches the face in the reference image.'),
  reason: z.string().describe('A brief reason for failure (e.g., "Gesture not detected" or "Faces do not match"). Empty if successful.'),
});
export type LivenessOutput = z.infer<typeof LivenessOutputSchema>;

export async function verifyAndCompareFaces(input: LivenessInput): Promise<LivenessOutput> {
  return verifyAndCompareFacesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'livenessCheckPrompt',
  input: { schema: LivenessInputSchema },
  output: { schema: LivenessOutputSchema },
  prompt: `You are a highly advanced AI security agent. Your task is to verify a user's identity based on a live video and a reference photo.

You must perform two checks:
1.  **Liveness Check**: Analyze the video to confirm the user is a real, live person performing the requested gesture. The requested gesture was: "{{gesture}}".
2.  **Face Match Check**: Compare the face in the video with the face in the provided reference image.

Here is the data:
-   **Live Video**: {{media url=videoDataUri}}
-   **Reference Photo**: {{media url=referenceImageDataUri}}

**Analysis Steps:**
1.  **Liveness:** Did the person in the video perform the gesture "{{gesture}}"? Set \`isLive\` to true or false.
2.  **Face Match:** Does the face in the video belong to the same person as in the reference photo? Set \`isMatch\` to true or false.

**Output:**
-   If both checks pass, set \`isLive\` and \`isMatch\` to true and \`reason\` to an empty string.
-   If the liveness check fails, set \`isLive\` to false, \`isMatch\` to false, and provide a user-friendly reason (e.g., "The required gesture was not detected.").
-   If the liveness is confirmed but the face match fails, set \`isLive\` to true, \`isMatch\` to false, and set the reason to "Face does not match the profile photo.".
-   Do not approve if the video is static, a recording of a screen, or doesn't clearly show the gesture.
`,
});

const verifyAndCompareFacesFlow = ai.defineFlow(
  {
    name: 'verifyAndCompareFacesFlow',
    inputSchema: LivenessInputSchema,
    outputSchema: LivenessOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
