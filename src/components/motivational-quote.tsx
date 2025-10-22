
import { getMotivationalQuote } from '@/ai/flows/motivational-quote-of-the-day';
import { MessageSquareQuote } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Terminal, ServerCrash } from 'lucide-react';

export async function MotivationalQuote() {
  if (!process.env.GEMINI_API_KEY) {
    return (
      <Alert>
        <Terminal className="h-4 w-4" />
        <AlertTitle>Set up your Gemini API key</AlertTitle>
        <AlertDescription>
          To enable the motivational quote feature, please add your Gemini API key to the .env file.
        </AlertDescription>
      </Alert>
    );
  }

  try {
    const { quote } = await getMotivationalQuote();

    return (
      <Card className="bg-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="relative">
            <MessageSquareQuote className="absolute -top-4 -left-4 h-10 w-10 text-primary/20" aria-hidden="true"/>
            <blockquote className="text-center text-lg italic text-foreground/80">
              "{quote}"
            </blockquote>
            <MessageSquareQuote className="absolute -bottom-4 -right-4 h-10 w-10 text-primary/20 transform scale-x-[-1]" aria-hidden="true"/>
          </div>
        </CardContent>
      </Card>
    );
  } catch (error) {
    console.error("Failed to fetch motivational quote:", error);
    return (
       <Alert variant="destructive">
        <ServerCrash className="h-4 w-4" />
        <AlertTitle>Quote Service Unavailable</AlertTitle>
        <AlertDescription>
          The AI model for quotes is currently overloaded. Please try again in a few moments.
        </AlertDescription>
      </Alert>
    )
  }
}
