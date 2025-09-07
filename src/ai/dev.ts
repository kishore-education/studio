import { config } from 'dotenv';
config();

import '@/ai/flows/identify-relevant-counselors.ts';
import '@/ai/flows/summarize-wellness-resources.ts';
import '@/ai/flows/generate-coping-strategies.ts';
import '@/ai/flows/text-to-speech.ts';
