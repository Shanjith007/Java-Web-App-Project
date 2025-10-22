import { getMotivationalQuote } from '@/ai/flows/motivational-quote-of-the-day';
import { MessageSquareQuote } from 'lucide-react';
import { Card, CardContent } from './ui/card';

export async function MotivationalQuote() {
  try {
    const { quote } = await getMotivationalQuote();

    return (
      <Card className="bg-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="relative">
            <MessageSquareQuote className="absolute -top-4 -left-4 h-10 w-10 text-primary/20" aria-hidden="true"/>
            <blockquote className="text-center text-lg italic text-primary-foreground/80">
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
       <Card className="bg-destructive/10 border-destructive/20">
        <CardContent className="p-6">
          <p className="text-center text-destructive">Could not load a motivational quote. Please try again later.</p>
        </CardContent>
      </Card>
    )
  }
}
