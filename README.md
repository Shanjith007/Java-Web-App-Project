# Firebase Studio

This is a NextJS starter in Firebase Studio.

## Getting Started

To get started, take a look at `src/app/page.tsx`.

## Setup Gemini API Key

To use the generative AI features in this application, you need a Gemini API key.

1.  **Get your API key**: Visit [Google AI Studio](https://aistudio.google.com/app/apikey) to create and copy your API key.
2.  **Set the environment variable**: Open the `.env` file in the root of this project and replace `YOUR_API_KEY_HERE` with your actual key.

```
GEMINI_API_KEY="YOUR_API_KEY_HERE"
```

After you've set up your API key, the motivational quote feature on the dashboard will be enabled.