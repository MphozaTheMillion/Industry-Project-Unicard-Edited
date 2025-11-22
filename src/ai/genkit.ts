'use server';

import {genkit, type Plugin} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const plugins: Plugin[] = [];

if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) {
  plugins.push(googleAI());
} else {
  console.warn(
    '\n\n💡 Genkit AI features are disabled. To enable them, please set the GEMINI_API_KEY environment variable in your .env file.\nFor more details, see https://genkit.dev/docs/plugins/google-genai#api-key-setup\n'
  );
}

export const ai = genkit({
  plugins: plugins,
  model: 'googleai/gemini-2.5-flash',
});
